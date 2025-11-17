import bcrypt from "bcrypt";
import { randomBytes } from "crypto";
import { storage } from "./storage";
import type { Express, RequestHandler } from "express";
import session from "express-session";
import connectPg from "connect-pg-simple";
import sgMail from "@sendgrid/mail";

const SALT_ROUNDS = 12;

if (process.env.SENDGRID_API_KEY) {
  sgMail.setApiKey(process.env.SENDGRID_API_KEY);
}

function generateUserId(): string {
  return randomBytes(16).toString("hex");
}

export function getEmailAuthSession() {
  const sessionTtl = 7 * 24 * 60 * 60 * 1000; // 1 week
  const pgStore = connectPg(session);
  const sessionStore = new pgStore({
    conString: process.env.DATABASE_URL,
    createTableIfMissing: false,
    ttl: sessionTtl,
    tableName: 'sessions',
  });
  
  // For native Capacitor apps (cross-origin requests), we need sameSite: 'none' with secure: true
  // Replit always uses HTTPS, so we can safely use secure: true and sameSite: 'none'
  // This allows native apps to send session cookies with cross-origin requests
  const isReplitEnvironment = !!process.env.REPL_ID;
  
  return session({
    secret: process.env.SESSION_SECRET!,
    store: sessionStore,
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      secure: isReplitEnvironment, // Replit uses HTTPS
      maxAge: sessionTtl,
      sameSite: isReplitEnvironment ? 'none' : 'lax', // 'none' for native apps on Replit
    },
  });
}

// export function getEmailAuthSession() {
//   const sessionTtl = 7 * 24 * 60 * 60 * 1000; // 1 week in milliseconds
//   const pgStore = connectPg(session);

//   const sessionStore = new pgStore({
//     conString: process.env.DATABASE_URL,
//     createTableIfMissing: false,
//     ttl: sessionTtl / 1000, // Convert to seconds for postgres
//     tableName: "sessions",
//   });

//   // Test database connection
//   sessionStore.on("error", (err) => {
//     console.error("❌ Session store error:", err);
//   });

//   console.log("🔧 Session store configured");

//   // Cookie configuration for different environments
//   // For web (same-origin): use 'lax' sameSite
//   // For Capacitor (cross-origin): use 'none' sameSite with secure
//   const isProduction = process.env.NODE_ENV === "production";
//   const isHTTPS =
//     process.env.FORCE_SECURE_COOKIES === "true" ||
//     process.env.PROTOCOL === "https" ||
//     (process.env.NODE_ENV === "production" && process.env.REPL_SLUG); // Replit uses HTTPS

//   // For web apps (same-origin), we can use 'lax' which is more permissive
//   // For Capacitor apps (cross-origin), we need 'none' with secure: true
//   // Since we can't detect client type on server, we use 'lax' for web compatibility
//   // Capacitor apps will need to be configured with HTTPS
//   const cookieSameSite = isHTTPS ? "none" : "lax";

//   return session({
//     store: sessionStore,
//     secret:
//       process.env.SESSION_SECRET || "fallback-secret-change-in-production",
//     resave: true, // IMPORTANT: Set to true for mobile apps
//     saveUninitialized: false,
//     rolling: true, // Refresh expiration on activity
//     name: "connect.sid",
//     cookie: {
//       httpOnly: true, // Security: prevents JavaScript access
//       secure: isHTTPS, // Use secure cookies with HTTPS
//       maxAge: sessionTtl,
//       sameSite: cookieSameSite, // 'lax' for same-origin, 'none' for cross-origin (requires secure)
//       path: "/",
//       domain: undefined, // Don't set domain for compatibility
//     },
//   });
// }

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, SALT_ROUNDS);
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

export async function registerUser(email: string, password: string, firstName: string, lastName: string, location: string) {
  const existingUser = await storage.getUserByEmail(email);
  if (existingUser) {
    throw new Error('Email already registered');
  }

  const userId = generateUserId();
  const passwordHash = await hashPassword(password);

  await storage.createUser({
    id: userId,
    email,
    firstName,
    lastName,
    location,
    passwordHash,
    emailNotifications: true,
    preferredLanguage: 'de',
  });

  const user = await storage.getUser(userId);
  return user;
}

export async function loginUser(email: string, password: string) {
  const user = await storage.getUserByEmail(email);
  
  if (!user || !user.passwordHash) {
    throw new Error('Invalid email or password');
  }

  const isValid = await verifyPassword(password, user.passwordHash);
  if (!isValid) {
    throw new Error('Invalid email or password');
  }

  await storage.updateUserLoginTime(user.id);

  return user;
}

export async function generatePasswordResetToken(email: string) {
  const user = await storage.getUserByEmail(email);
  
  if (!user) {
    throw new Error('User not found');
  }

  const resetToken = randomBytes(32).toString('hex');
  const resetExpires = new Date(Date.now() + 3600000); // 1 hour from now

  await storage.setPasswordResetToken(user.id, resetToken, resetExpires);

  return { user, resetToken };
}

export async function sendPasswordResetEmail(email: string, resetToken: string, userName: string, language: string = 'de') {
  const resetUrl = `https://kiddiesfleamarket.ch/reset-password?token=${resetToken}`;
  
  const subject = language === 'de' 
    ? 'Passwort zurücksetzen - Kiddies Flea Market'
    : 'Reset Your Password - Kiddies Flea Market';
  
  const htmlContent = language === 'de' ? `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
    </head>
    <body style="margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Arial, sans-serif; background-color: #f9fafb;">
      <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #f9fafb; padding: 40px 20px;">
        <tr>
          <td align="center">
            <table width="600" cellpadding="0" cellspacing="0" style="background-color: #ffffff; border-radius: 12px; box-shadow: 0 2px 8px rgba(0,0,0,0.05); max-width: 600px;">
              <tr>
                <td style="padding: 40px 40px 30px 40px; text-align: center; border-bottom: 1px solid #e5e7eb;">
                  <h1 style="margin: 0; color: #047857; font-size: 24px;">Passwort zurücksetzen</h1>
                </td>
              </tr>
              <tr>
                <td style="padding: 40px;">
                  <p style="margin: 0 0 20px 0; color: #374151; font-size: 16px; line-height: 24px;">
                    Hallo ${userName},
                  </p>
                  <p style="margin: 0 0 20px 0; color: #374151; font-size: 16px; line-height: 24px;">
                    Wir haben eine Anfrage zum Zurücksetzen deines Passworts für dein Kiddies Flea Market Konto erhalten.
                  </p>
                  <p style="margin: 0 0 30px 0; color: #374151; font-size: 16px; line-height: 24px;">
                    Klicke auf den Button unten, um ein neues Passwort zu erstellen:
                  </p>
                  <table width="100%" cellpadding="0" cellspacing="0">
                    <tr>
                      <td align="center" style="padding: 0 0 30px 0;">
                        <a href="${resetUrl}" style="display: inline-block; padding: 14px 32px; background-color: #047857; color: #ffffff; text-decoration: none; border-radius: 8px; font-weight: 600; font-size: 16px;">Passwort zurücksetzen</a>
                      </td>
                    </tr>
                  </table>
                  <p style="margin: 0 0 20px 0; color: #6b7280; font-size: 14px; line-height: 20px;">
                    Dieser Link ist 1 Stunde gültig. Wenn du diese Anfrage nicht gestellt hast, kannst du diese E-Mail ignorieren.
                  </p>
                  <p style="margin: 0; color: #6b7280; font-size: 14px; line-height: 20px;">
                    Falls der Button nicht funktioniert, kopiere diesen Link in deinen Browser:<br>
                    <a href="${resetUrl}" style="color: #047857; word-break: break-all;">${resetUrl}</a>
                  </p>
                </td>
              </tr>
              <tr>
                <td style="padding: 30px 40px; background-color: #f9fafb; border-top: 1px solid #e5e7eb; border-radius: 0 0 12px 12px;">
                  <p style="margin: 0; color: #6b7280; font-size: 12px; line-height: 18px; text-align: center;">
                    Kiddies Flea Market - Dein lokaler Marktplatz für Kinderartikel
                  </p>
                </td>
              </tr>
            </table>
          </td>
        </tr>
      </table>
    </body>
    </html>
  ` : `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
    </head>
    <body style="margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Arial, sans-serif; background-color: #f9fafb;">
      <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #f9fafb; padding: 40px 20px;">
        <tr>
          <td align="center">
            <table width="600" cellpadding="0" cellspacing="0" style="background-color: #ffffff; border-radius: 12px; box-shadow: 0 2px 8px rgba(0,0,0,0.05); max-width: 600px;">
              <tr>
                <td style="padding: 40px 40px 30px 40px; text-align: center; border-bottom: 1px solid #e5e7eb;">
                  <h1 style="margin: 0; color: #047857; font-size: 24px;">Reset Your Password</h1>
                </td>
              </tr>
              <tr>
                <td style="padding: 40px;">
                  <p style="margin: 0 0 20px 0; color: #374151; font-size: 16px; line-height: 24px;">
                    Hello ${userName},
                  </p>
                  <p style="margin: 0 0 20px 0; color: #374151; font-size: 16px; line-height: 24px;">
                    We received a request to reset your password for your Kiddies Flea Market account.
                  </p>
                  <p style="margin: 0 0 30px 0; color: #374151; font-size: 16px; line-height: 24px;">
                    Click the button below to create a new password:
                  </p>
                  <table width="100%" cellpadding="0" cellspacing="0">
                    <tr>
                      <td align="center" style="padding: 0 0 30px 0;">
                        <a href="${resetUrl}" style="display: inline-block; padding: 14px 32px; background-color: #047857; color: #ffffff; text-decoration: none; border-radius: 8px; font-weight: 600; font-size: 16px;">Reset Password</a>
                      </td>
                    </tr>
                  </table>
                  <p style="margin: 0 0 20px 0; color: #6b7280; font-size: 14px; line-height: 20px;">
                    This link will expire in 1 hour. If you didn't request this, you can safely ignore this email.
                  </p>
                  <p style="margin: 0; color: #6b7280; font-size: 14px; line-height: 20px;">
                    If the button doesn't work, copy and paste this link into your browser:<br>
                    <a href="${resetUrl}" style="color: #047857; word-break: break-all;">${resetUrl}</a>
                  </p>
                </td>
              </tr>
              <tr>
                <td style="padding: 30px 40px; background-color: #f9fafb; border-top: 1px solid #e5e7eb; border-radius: 0 0 12px 12px;">
                  <p style="margin: 0; color: #6b7280; font-size: 12px; line-height: 18px; text-align: center;">
                    Kiddies Flea Market - Your local marketplace for children's items
                  </p>
                </td>
              </tr>
            </table>
          </td>
        </tr>
      </table>
    </body>
    </html>
  `;

  const msg = {
    to: email,
    from: {
      email: process.env.NOTIFICATION_FROM_EMAIL || 'noreply@kiddiesfleamarket.ch',
      name: 'Kiddies Flea Market'
    },
    subject,
    html: htmlContent,
  };

  try {
    await sgMail.send(msg);
    console.log(`Password reset email sent to ${email}`);
  } catch (error) {
    console.error('Error sending password reset email:', error);
    throw new Error('Failed to send password reset email');
  }
}

export async function resetPassword(token: string, newPassword: string) {
  const user = await storage.getUserByResetToken(token);
  
  if (!user || !user.passwordResetExpires) {
    throw new Error('Invalid or expired reset token');
  }

  if (new Date() > user.passwordResetExpires) {
    throw new Error('Reset token has expired');
  }

  const passwordHash = await hashPassword(newPassword);
  await storage.updatePassword(user.id, passwordHash);
  await storage.clearPasswordResetToken(user.id);

  return user;
}

export function setupEmailAuthRoutes(app: Express) {
  app.post('/api/auth/register', async (req, res) => {
    try {
      const { email, password, firstName, lastName, location } = req.body;

      if (!email || !password || !firstName || !lastName || !location) {
        return res.status(400).json({ message: 'All fields are required' });
      }

      if (password.length < 8) {
        return res.status(400).json({ message: 'Password must be at least 8 characters' });
      }

      const user = await registerUser(email, password, firstName, lastName, location);

      if (!user) {
        return res.status(500).json({ message: 'Registration failed' });
      }

      (req.session as any).userId = user.id;

      // CRITICAL: Save session explicitly and wait for completion
      await new Promise<void>((resolve, reject) => {
        req.session.save((err) => {
          if (err) {
            console.error("Session save error:", err);
            reject(err);
          } else {
            console.log("Session saved successfully:", {
              userId: user.id,
              sessionId: req.sessionID,
              email: user.email,
            });
            resolve();
          }
        });
      });

      res.json({ success: true, user });
    } catch (error: any) {
      console.error('Registration error:', error);
      res.status(400).json({ message: error.message || 'Registration failed' });
    }
  });

  app.post('/api/auth/login', async (req, res) => {
    try {
      const { email, password } = req.body;

      if (!email || !password) {
        return res.status(400).json({ message: 'Email and password are required' });
      }

      const user = await loginUser(email, password);

      (req.session as any).userId = user.id;

      // CRITICAL: Save session explicitly and wait for completion
      await new Promise<void>((resolve, reject) => {
        req.session.save((err) => {
          if (err) {
            console.error("Session save error:", err);
            reject(err);
          } else {
            console.log("Session saved successfully:", {
              userId: user.id,
              sessionId: req.sessionID,
              email: user.email,
            });
            resolve();
          }
        });
      });

      res.json({ success: true, user });
    } catch (error: any) {
      console.error('Login error:', error);
      res.status(401).json({ message: error.message || 'Login failed' });
    }
  });

  app.post('/api/auth/logout', (req, res) => {
    req.session.destroy((err) => {
      if (err) {
        return res.status(500).json({ message: 'Logout failed' });
      }
      res.clearCookie('connect.sid');
      res.json({ success: true });
    });
  });

  app.get('/api/auth/me', async (req, res) => {
    const userId = (req.session as any).userId;
    
    if (!userId) {
      return res.status(401).json({ message: 'Unauthorized' });
    }

    try {
      const user = await storage.getUser(userId);
      if (!user) {
        return res.status(401).json({ message: 'User not found' });
      }
      res.json(user);
    } catch (error) {
      console.error('Error fetching user:', error);
      res.status(500).json({ message: 'Failed to fetch user' });
    }
  });

  app.post('/api/auth/forgot-password', async (req, res) => {
    try {
      const { email } = req.body;

      if (!email) {
        return res.status(400).json({ message: 'Email is required' });
      }

      const { user, resetToken } = await generatePasswordResetToken(email);
      
      const userName = `${user.firstName} ${user.lastName}`;
      await sendPasswordResetEmail(email, resetToken, userName, user.preferredLanguage || 'de');

      res.json({ success: true, message: 'Password reset email sent' });
    } catch (error: any) {
      console.error('Forgot password error:', error);
      res.status(400).json({ message: error.message || 'Failed to send reset email' });
    }
  });

  app.post('/api/auth/reset-password', async (req, res) => {
    try {
      const { token, password } = req.body;

      if (!token || !password) {
        return res.status(400).json({ message: 'Token and password are required' });
      }

      if (password.length < 8) {
        return res.status(400).json({ message: 'Password must be at least 8 characters' });
      }

      const user = await resetPassword(token, password);

      res.json({ success: true, message: 'Password reset successfully' });
    } catch (error: any) {
      console.error('Reset password error:', error);
      res.status(400).json({ message: error.message || 'Failed to reset password' });
    }
  });
}

export const isEmailAuthenticated: RequestHandler = async (req, res, next) => {
  const userId = (req.session as any).userId;

  if (!userId) {
    return res.status(401).json({ message: 'Unauthorized' });
  }

  try {
    const user = await storage.getUser(userId);
    if (!user) {
      return res.status(401).json({ message: 'User not found' });
    }
    next();
  } catch (error) {
    res.status(401).json({ message: 'Unauthorized' });
  }
};
