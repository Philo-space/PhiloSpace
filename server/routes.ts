import type { Express } from "express";
import { createServer, type Server } from "http";

export async function registerRoutes(app: Express): Promise<Server> {
  // Health check endpoint
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok", timestamp: new Date().toISOString() });
  });

  // PWA-related endpoints could be added here if needed
  // For now, the AI dialogue is handled entirely on the frontend
  
  const httpServer = createServer(app);
  return httpServer;
}
