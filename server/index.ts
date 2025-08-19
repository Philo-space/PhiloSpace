import express, { type Request, Response, NextFunction } from "express";
import { registerRoutes } from "./routes";
import { setupVite, serveStatic, log } from "./vite";
import { config, logStartupInfo } from "./config";
import { logger } from "./utils/logger";
import { securityHeaders, corsMiddleware } from "./middleware/security";
import { sanitizeInput } from "./middleware/validation";

// Log startup information
logStartupInfo();

const app = express();

// Security and CORS middleware
app.use(corsMiddleware);
app.use(securityHeaders);

// Body parsing with limits
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: false, limit: '10mb' }));

// Input sanitization
app.use(sanitizeInput);

// Trust proxy for accurate IP addresses behind reverse proxies
app.set('trust proxy', true);

// Enhanced request logging middleware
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
    
    // Log all requests in development, only API requests in production
    const shouldLog = config.NODE_ENV === 'development' || path.startsWith("/api");
    
    if (shouldLog) {
      logger.request(req.method, path, res.statusCode, duration, {
        ip: req.ip,
        userAgent: req.get('User-Agent'),
        ...(capturedJsonResponse && res.statusCode >= 400 ? { response: capturedJsonResponse } : {})
      });
    }
  });

  next();
});

(async () => {
  const server = await registerRoutes(app);

  // Enhanced error handling middleware
  app.use((err: any, req: Request, res: Response, _next: NextFunction) => {
    const status = err.status || err.statusCode || 500;
    const message = err.message || "Internal Server Error";
    
    // Log error with context
    logger.error('Request error', {
      error: message,
      status,
      method: req.method,
      path: req.path,
      ip: req.ip,
      userAgent: req.get('User-Agent'),
      stack: config.NODE_ENV === 'development' ? err.stack : undefined
    });
    
    // Send error response (hide stack trace in production)
    const errorResponse = {
      error: message,
      status,
      ...(config.NODE_ENV === 'development' ? { stack: err.stack } : {})
    };
    
    res.status(status).json(errorResponse);
  });

  // importantly only setup vite in development and after
  // setting up all the other routes so the catch-all route
  // doesn't interfere with the other routes
  if (app.get("env") === "development") {
    await setupVite(app, server);
  } else {
    serveStatic(app);
  }

  // Handle graceful shutdown
  process.on('SIGTERM', () => {
    logger.info('SIGTERM received, shutting down gracefully');
    server.close(() => {
      logger.info('Process terminated');
      process.exit(0);
    });
  });
  
  process.on('SIGINT', () => {
    logger.info('SIGINT received, shutting down gracefully');
    server.close(() => {
      logger.info('Process terminated');
      process.exit(0);
    });
  });
  
  // Catch unhandled errors
  process.on('unhandledRejection', (reason, promise) => {
    logger.error('Unhandled Rejection', { reason, promise });
  });
  
  process.on('uncaughtException', (error) => {
    logger.error('Uncaught Exception', { error: error.message, stack: error.stack });
    process.exit(1);
  });

  // Use configured port
  const port = config.PORT;
  server.listen({
    port,
    host: "0.0.0.0",
    reusePort: true,
  }, () => {
    log(`serving on port ${port}`);
  });
})();
