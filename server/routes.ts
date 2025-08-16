import type { Express } from "express";
import { createServer, type Server } from "http";

export async function registerRoutes(app: Express): Promise<Server> {
  // Health check endpoint for independent operation
  app.get("/api/health", (req, res) => {
    res.json({ 
      status: "ok", 
      timestamp: new Date().toISOString(),
      mode: "independent",
      storage: "client-side",
      privacy: "local-only"
    });
  });

  // Privacy and security status endpoint
  app.get("/api/privacy", (req, res) => {
    res.json({ 
      dataStorage: "client-side-only",
      tracking: "none",
      cookies: "none",
      thirdParty: "ai-only",
      retention: "user-controlled"
    });
  });
  
  const httpServer = createServer(app);
  return httpServer;
}
