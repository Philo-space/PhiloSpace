// Client-side data schemas for local storage
// No database schemas needed - everything stored locally

export interface DialogueMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: number;
}

export interface DialogueSession {
  id: string;
  philosopher: string;
  title: string;
  messages: DialogueMessage[];
  createdAt: number;
  lastModified: number;
}

export interface JournalEntry {
  id: string;
  title: string;
  content: string;
  tags?: string[];
  createdAt: number;
  lastModified: number;
}

export interface AppSettings {
  theme: 'dark' | 'light' | 'system';
  language: string;
  notifications: boolean;
  privacy: {
    analytics: boolean;
    functional: boolean;
    marketing: boolean;
  };
}

// Validation helpers for client-side use
export const validateDialogueMessage = (message: any): message is DialogueMessage => {
  return (
    typeof message === 'object' &&
    typeof message.id === 'string' &&
    typeof message.role === 'string' &&
    ['user', 'assistant'].includes(message.role) &&
    typeof message.content === 'string' &&
    typeof message.timestamp === 'number'
  );
};

export const validateJournalEntry = (entry: any): entry is JournalEntry => {
  return (
    typeof entry === 'object' &&
    typeof entry.id === 'string' &&
    typeof entry.title === 'string' &&
    typeof entry.content === 'string' &&
    typeof entry.createdAt === 'number' &&
    typeof entry.lastModified === 'number'
  );
};