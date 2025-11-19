import * as client from "openid-client";
import { Strategy, type VerifyFunction } from "openid-client/passport";

import passport from "passport";
import session from "express-session";
import type { Express, RequestHandler } from "express";
import memoize from "memoizee";
import connectPg from "connect-pg-simple";
import { storage } from "./storage";

// Check if Replit Auth is available (only on Replit platform)
const isReplitAuthAvailable = () => {
  return !!(process.env.REPLIT_DOMAINS && process.env.REPL_ID);
};

const getOidcConfig = memoize(
  async () => {
    if (!isReplitAuthAvailable()) {
      throw new Error("Replit Auth not available - missing REPLIT_DOMAINS or REPL_ID");
    }
    return await client.discovery(
      new URL(process.env.ISSUER_URL ?? "https://replit.com/oidc"),
      process.env.REPL_ID!
    );
  },
  { maxAge: 3600 * 1000 }
);

export function getSession() {
  const sessionTtl = 7 * 24 * 60 * 60 * 1000; // 1 week
  const pgStore = connectPg(session);
  const sessionStore = new pgStore({
    conString: process.env.DATABASE_URL,
    createTableIfMissing: false,
    ttl: sessionTtl,
    tableName: "sessions",
  });
  return session({
    secret: process.env.SESSION_SECRET!,
    store: sessionStore,
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      maxAge: sessionTtl,
      sameSite: 'lax', // Important for PWA session persistence
    },
  });
}

function updateUserSession(
  user: any,
  tokens: client.TokenEndpointResponse & client.TokenEndpointResponseHelpers
) {
  user.claims = tokens.claims();
  user.access_token = tokens.access_token;
  user.refresh_token = tokens.refresh_token;
  user.expires_at = user.claims?.exp;
}

async function upsertUser(
  claims: any,
) {
  // Get existing user to preserve manually updated profile data
  const existingUser = await storage.getUser(claims["sub"]);
  
  await storage.upsertUser({
    id: claims["sub"],
    email: claims["email"],
    // Only update names if they don't exist locally (preserve manual changes)
    firstName: existingUser?.firstName || claims["first_name"],
    lastName: existingUser?.lastName || claims["last_name"],
    // Only update profile image if user hasn't uploaded their own
    profileImageUrl: existingUser?.profileImageUrl || claims["profile_image_url"],
  });
}

export async function setupAuth(app: Express) {
  app.set("trust proxy", 1);
  app.use(getSession());
  app.use(passport.initialize());
  app.use(passport.session());

  // Only set up Replit Auth if running on Replit platform
  if (!isReplitAuthAvailable()) {
    console.log('⚠️  Replit Auth not available - running with email/password auth only');
    passport.serializeUser((user: Express.User, cb) => cb(null, user));
    passport.deserializeUser((user: Express.User, cb) => cb(null, user));
    return null; // No OIDC config when running locally
  }

  const config = await getOidcConfig();

  const verify: VerifyFunction = async (
    tokens: client.TokenEndpointResponse & client.TokenEndpointResponseHelpers,
    verified: passport.AuthenticateCallback
  ) => {
    const user = {};
    updateUserSession(user, tokens);
    await upsertUser(tokens.claims());
    verified(null, user);
  };

  for (const domain of process.env
    .REPLIT_DOMAINS!.split(",")) {
    const strategy = new Strategy(
      {
        name: `replitauth:${domain}`,
        config,
        scope: "openid email profile offline_access",
        callbackURL: `https://${domain}/api/callback`,
      },
      verify,
    );
    passport.use(strategy);
  }

  passport.serializeUser((user: Express.User, cb) => cb(null, user));
  passport.deserializeUser((user: Express.User, cb) => cb(null, user));

  return config;
}

export function setupAuthRoutes(app: Express, config: any) {
  // Skip Replit Auth routes if not available (running locally)
  if (!config) {
    console.log('⚠️  Skipping Replit Auth routes - use email/password to login');
    return;
  }

  app.get("/api/login", (req, res, next) => {
    passport.authenticate(`replitauth:${req.hostname}`, {
      prompt: "login consent",
      scope: ["openid", "email", "profile", "offline_access"],
    })(req, res, next);
  });

  app.get("/api/callback", (req, res, next) => {
    passport.authenticate(`replitauth:${req.hostname}`, {
      successReturnToOrRedirect: "/",
      failureRedirect: "/api/login",
    })(req, res, next);
  });

  app.get("/api/logout", (req, res) => {
    req.logout(() => {
      res.redirect(
        client.buildEndSessionUrl(config, {
          client_id: process.env.REPL_ID!,
          post_logout_redirect_uri: `${req.protocol}://${req.hostname}`,
        }).href
      );
    });
  });

  // Session-only logout for native apps (no external redirect)
  app.post("/api/logout/session", (req, res) => {
    req.logout(() => {
      req.session.destroy((err) => {
        if (err) {
          return res.status(500).json({ message: "Failed to logout" });
        }
        res.clearCookie("connect.sid");
        res.json({ success: true, message: "Logged out successfully" });
      });
    });
  });
}

// Unified authentication middleware that supports BOTH Replit Auth AND email/password auth
export const isAuthenticated: RequestHandler = async (req, res, next) => {
  // Check for email/password auth first (session-based)
  const sessionUserId = (req.session as any)?.userId;
  
  console.log("🔍 Auth check:", {
    path: req.path,
    method: req.method,
    sessionUserId,
    hasSession: !!req.session,
    sessionID: req.sessionID,
    isAuthenticated: req.isAuthenticated(),
    hasUser: !!req.user
  });
  
  if (sessionUserId) {
    // Email/password auth is valid - attach userId to req for consistency
    (req as any).userId = sessionUserId;
    console.log("✅ Email auth valid for user:", sessionUserId);
    return next();
  }

  // Check for Replit Auth (OAuth-based)
  const user = req.user as any;

  if (!req.isAuthenticated() || !user?.expires_at) {
    console.log("❌ Auth failed - no valid session or Replit auth");
    return res.status(401).json({ message: "Unauthorized" });
  }

  const now = Math.floor(Date.now() / 1000);
  if (now <= user.expires_at) {
    // Replit Auth is valid - attach userId to req for consistency
    (req as any).userId = user.claims.sub;
    return next();
  }

  const refreshToken = user.refresh_token;
  if (!refreshToken) {
    res.status(401).json({ message: "Unauthorized" });
    return;
  }

  try {
    const config = await getOidcConfig();
    const tokenResponse = await client.refreshTokenGrant(config, refreshToken);
    updateUserSession(user, tokenResponse);
    (req as any).userId = user.claims.sub;
    return next();
  } catch (error) {
    res.status(401).json({ message: "Unauthorized" });
    return;
  }
};
