import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertDialogueSessionSchema } from "@shared/schema";

export async function registerRoutes(app: Express): Promise<Server> {
  // Health check endpoint
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok", timestamp: new Date().toISOString() });
  });

  // API key endpoint for frontend
  app.get("/api/config", (req, res) => {
    res.json({ 
      openaiApiKey: process.env.OPENAI_API_KEY,
      openrouterApiKey: process.env.OPENROUTER_API_KEY
    });
  });

  // Dialogue session endpoints
  app.post("/api/dialogues", async (req, res) => {
    try {
      const dialogueData = insertDialogueSessionSchema.parse(req.body);
      const dialogue = await storage.saveDialogueSession(dialogueData);
      res.json(dialogue);
    } catch (error) {
      console.error("Failed to save dialogue:", error);
      res.status(400).json({ error: "Failed to save dialogue" });
    }
  });

  app.get("/api/dialogues", async (req, res) => {
    try {
      const userId = req.query.userId as string | undefined;
      const dialogues = await storage.getDialogueSessions(userId);
      res.json(dialogues);
    } catch (error) {
      console.error("Failed to get dialogues:", error);
      res.status(500).json({ error: "Failed to get dialogues" });
    }
  });

  app.delete("/api/dialogues/:id", async (req, res) => {
    try {
      await storage.deleteDialogueSession(req.params.id);
      res.json({ success: true });
    } catch (error) {
      console.error("Failed to delete dialogue:", error);
      res.status(500).json({ error: "Failed to delete dialogue" });
    }
  });
  
  const httpServer = createServer(app);
  return httpServer;
}
