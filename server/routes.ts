import type { Express } from "express";
import { createServer, type Server } from "http";
import { config, features } from './config';
import { logger } from './utils/logger';
import { rateLimit } from './middleware/security';
import { getHealthStatus } from './utils/health';
import { performanceMonitor } from './utils/performance';

export async function registerRoutes(app: Express): Promise<Server> {
  // Apply rate limiting to API routes
  app.use('/api', rateLimit(15 * 60 * 1000, 100)); // 100 requests per 15 minutes

  // Health check endpoint with enhanced information
  app.get("/api/health", async (req, res) => {
    const healthStatus = await getHealthStatus();
    const health = {
      ...healthStatus,
      timestamp: new Date().toISOString(),
      environment: config.NODE_ENV,
      version: process.env.npm_package_version || '1.0.0',
      uptime: process.uptime(),
      features: {
        database: features.database,
        ai: features.ai,
        fileStorage: features.fileStorage,
        sessions: features.sessions
      },
      memory: process.memoryUsage(),
      node: process.version
    };
    
    logger.debug('Health check requested', { ip: req.ip });
    res.json(health);
  });

  // Performance metrics endpoint (development only)
  if (config.NODE_ENV === 'development') {
    app.get('/api/metrics', (req, res) => {
      const since = req.query.since ? parseInt(req.query.since as string) : undefined;
      const summary = performanceMonitor.getSummary(since);
      res.json({
        summary,
        timestamp: new Date().toISOString()
      });
    });
  }

  // Privacy and security status endpoint
  app.get("/api/privacy", (req, res) => {
    res.json({ 
      dataStorage: "client-side-only",
      tracking: "none",
      cookies: "session-only",
      thirdParty: "ai-providers-only",
      retention: "user-controlled",
      encryption: "tls-in-transit",
      compliance: "privacy-by-design"
    });
  });

  // Configuration info endpoint (non-sensitive)
  app.get("/api/config", (req, res) => {
    res.json({
      features: {
        ai: features.ai,
        database: features.database,
        fileStorage: features.fileStorage
      },
      environment: config.NODE_ENV,
      version: process.env.npm_package_version || '1.0.0'
    });
  });

  // Error simulation endpoint for development
  if (config.NODE_ENV === 'development') {
    app.get('/api/test-error', (req, res) => {
      throw new Error('Test error for development');
    });
  }
  
  const httpServer = createServer(app);
  return httpServer;
}
