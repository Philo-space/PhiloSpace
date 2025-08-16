import type { Express } from "express";
import { createServer, type Server } from "http";
import { validateRequest, sanitizeAndValidate, strictRateLimit } from "./middleware/security";

export async function registerRoutes(app: Express): Promise<Server> {
  // Health check endpoint
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok", timestamp: new Date().toISOString() });
  });

  // App configuration endpoint for frontend
  app.get("/api/config", (req, res) => {
    res.json({ 
      status: "offline",
      features: {
        offline: true,
        localStorage: true,
        encryptedStorage: true
      }
    });
  });

  // Dialogue validation endpoint (data stored locally)
  app.post("/api/dialogues/validate", 
    sanitizeAndValidate.safeString('philosopher', 100),
    sanitizeAndValidate.safeHtmlContent('messages'),
    validateRequest,
    async (req, res) => {
      try {
        // Validate the dialogue data structure
        const { philosopher, messages } = req.body;
        if (!philosopher || !messages) {
          return res.status(400).json({ error: "Invalid dialogue data" });
        }
        res.json({ valid: true, timestamp: Date.now() });
      } catch (error) {
        console.error("Failed to validate dialogue:", error);
        res.status(400).json({ error: "Invalid dialogue data" });
      }
    }
  );

  // Journal validation endpoint (data stored locally)
  app.post("/api/journal/validate", 
    sanitizeAndValidate.safeString('title', 200),
    sanitizeAndValidate.safeHtmlContent('content'),
    validateRequest,
    async (req, res) => {
      try {
        const { title, content } = req.body;
        if (!title || !content) {
          return res.status(400).json({ error: "Invalid journal entry" });
        }
        res.json({ valid: true, timestamp: Date.now() });
      } catch (error) {
        console.error("Failed to validate journal entry:", error);
        res.status(400).json({ error: "Invalid journal entry" });
      }
    }
  );

  // Offline status endpoint
  app.get("/api/status", (req, res) => {
    res.json({ 
      online: true,
      mode: "offline",
      storage: "local",
      timestamp: Date.now()
    });
  });
  
  const httpServer = createServer(app);
  return httpServer;
}
