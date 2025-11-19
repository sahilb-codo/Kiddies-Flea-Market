import express, { type Request, Response, NextFunction } from "express";
import cors from "cors";
import { registerRoutes } from "./routes";
import { setupVite, serveStatic, log } from "./vite";
import path from "path";
import dotenv from 'dotenv';

const app = express();
dotenv.config({ path: '.env' })

// CORS configuration for native apps
app.use(cors({
  origin: (origin, callback) => {
    // Allow requests from:
    // 1. Capacitor native apps (capacitor://localhost, ionic://localhost, http://localhost)
    // 2. Replit domain
    // 3. No origin (same-origin requests, tools like curl)
    const allowedOrigins = [
      'capacitor://localhost',
      'ionic://localhost',
      'http://localhost',
      'http://localhost:5000',
      /\.replit\.app$/,
      /\.replit\.dev$/,
    ];
    
    if (!origin || allowedOrigins.some(allowed => 
      typeof allowed === 'string' ? allowed === origin : allowed.test(origin)
    )) {
      callback(null, true);
    } else {
      callback(null, true); // Allow all origins for now (tighten in production)
    }
  },
  credentials: true, // Allow cookies
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));

app.use(express.json());
app.use(express.urlencoded({ extended: false }));

// Serve uploaded images from client/public/uploads
app.use('/uploads', express.static(path.join(process.cwd(), 'client/public/uploads')));

// Force cache busting for deployment
app.use((req, res, next) => {
  res.set('Cache-Control', 'no-cache, no-store, must-revalidate');
  res.set('ETag', 'v1752043656561');
  res.set('Last-Modified', new Date().toUTCString());
  res.set('Pragma', 'no-cache');
  res.set('Expires', '0');
  next();
});

app.use((req, res, next) => {
  const start = Date.now();
  const path = req.path;
  let capturedJsonResponse: Record<string, any> | undefined = undefined;

  const originalResJson = res.json;
  res.json = function (bodyJson, ...args) {
    capturedJsonResponse = bodyJson;
    return originalResJson.apply(res, [bodyJson, ...args]);
  };

  res.on("finish", () => {
    const duration = Date.now() - start;
    if (path.startsWith("/api")) {
      let logLine = `${req.method} ${path} ${res.statusCode} in ${duration}ms`;
      if (capturedJsonResponse) {
        logLine += ` :: ${JSON.stringify(capturedJsonResponse)}`;
      }

      if (logLine.length > 80) {
        logLine = logLine.slice(0, 79) + "…";
      }

      log(logLine);
    }
  });

  next();
});

(async () => {
  const server = await registerRoutes(app);

  app.use((err: any, _req: Request, res: Response, _next: NextFunction) => {
    const status = err.status || err.statusCode || 500;
    const message = err.message || "Internal Server Error";

    res.status(status).json({ message });
    throw err;
  });

  // importantly only setup vite in development and after
  // setting up all the other routes so the catch-all route
  // doesn't interfere with the other routes
  if (process.env.NODE_ENV === "production") {
    try {
      serveStatic(app);
      console.log("Production mode: serving static files");
    } catch (error) {
      console.log("Static files not found, falling back to development mode");
      await setupVite(app, server);
    }
  } else {
    await setupVite(app, server);
  }

  // ALWAYS serve the app on port 5000
  // this serves both the API and the client.
  // It is the only port that is not firewalled.
  // const port = 5000;
  // server.listen({
  //   port,
  //   host: "0.0.0.0",
  //   reusePort: true,
  // }, () => {
  //   log(`serving on port ${port}`);
  // });

  const port = process.env.PORT || 5000;
  const host = "0.0.0.0"; // allow Android/iOS access
  
  server.listen({ port, host }, () => {
    // Use local IP only for logging, not for binding
    const displayHost = host === "0.0.0.0" ? "localhost" : host;
  
    log(`🚀 Server running at http://${displayHost}:${port}`);
  });
})();
