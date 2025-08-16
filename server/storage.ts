import { type User, type InsertUser, type DialogueSession, type InsertDialogueSession } from "@shared/schema";
import { randomUUID } from "crypto";

// modify the interface with any CRUD methods
// you might need

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  // Dialogue session methods
  saveDialogueSession(dialogue: InsertDialogueSession): Promise<DialogueSession>;
  getDialogueSessions(userId?: string): Promise<DialogueSession[]>;
  deleteDialogueSession(id: string): Promise<void>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private dialogueSessions: Map<string, DialogueSession>;

  constructor() {
    this.users = new Map();
    this.dialogueSessions = new Map();
  }

  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { ...insertUser, id, createdAt: new Date() };
    this.users.set(id, user);
    return user;
  }

  async saveDialogueSession(dialogue: InsertDialogueSession): Promise<DialogueSession> {
    const id = randomUUID();
    const now = new Date();
    const session: DialogueSession = {
      ...dialogue,
      userId: dialogue.userId ?? null,
      id,
      createdAt: now,
      updatedAt: now
    };
    this.dialogueSessions.set(id, session);
    return session;
  }

  async getDialogueSessions(userId?: string): Promise<DialogueSession[]> {
    const sessions = Array.from(this.dialogueSessions.values());
    if (userId) {
      return sessions.filter(session => session.userId === userId);
    }
    return sessions.sort((a, b) => b.updatedAt.getTime() - a.updatedAt.getTime());
  }

  async deleteDialogueSession(id: string): Promise<void> {
    this.dialogueSessions.delete(id);
  }
}

export const storage = new MemStorage();
