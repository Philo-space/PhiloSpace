// Local storage implementation - no external database required
// All data stored client-side with security

export interface LocalStorage {
  // Health check for server
  getHealthStatus(): { status: string; timestamp: string };
}

export class MemoryStorage implements LocalStorage {
  getHealthStatus() {
    return {
      status: "ok",
      timestamp: new Date().toISOString()
    };
  }
}

export const storage = new MemoryStorage();