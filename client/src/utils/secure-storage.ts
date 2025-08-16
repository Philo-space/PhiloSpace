import { SecurityManager, SecurityAudit } from '@/lib/security';

/**
 * Secure wrapper for journal and dialogue storage
 * Uses encryption for sensitive data
 */
export class SecureJournalStorage {
  private static readonly JOURNAL_KEY = 'philo-journal-entries';
  private static readonly DIALOGUE_KEY = 'philo-dialogue-history';

  /**
   * Save journal entry with encryption
   */
  static saveEntry(id: string, content: {
    title: string;
    content: string;
    tags?: string[];
    timestamp: number;
  }): void {
    try {
      const entries = this.getAllEntries();
      entries[id] = {
        ...content,
        lastModified: Date.now()
      };

      SecurityManager.storage.setItem(this.JOURNAL_KEY, entries, true);
      SecurityAudit.log('JOURNAL_ENTRY_SAVED', { entryId: id, encrypted: true });
    } catch (error) {
      console.error('Failed to save journal entry:', error);
      SecurityAudit.log('JOURNAL_SAVE_ERROR', { entryId: id, error: String(error) });
    }
  }

  /**
   * Get all journal entries (decrypted)
   */
  static getAllEntries(): Record<string, any> {
    try {
      const entries = SecurityManager.storage.getItem(this.JOURNAL_KEY, true);
      return entries || {};
    } catch (error) {
      console.error('Failed to load journal entries:', error);
      SecurityAudit.log('JOURNAL_LOAD_ERROR', { error: String(error) });
      return {};
    }
  }

  /**
   * Get specific journal entry
   */
  static getEntry(id: string): any | null {
    const entries = this.getAllEntries();
    return entries[id] || null;
  }

  /**
   * Delete journal entry
   */
  static deleteEntry(id: string): void {
    try {
      const entries = this.getAllEntries();
      delete entries[id];
      
      SecurityManager.storage.setItem(this.JOURNAL_KEY, entries, true);
      SecurityAudit.log('JOURNAL_ENTRY_DELETED', { entryId: id });
    } catch (error) {
      console.error('Failed to delete journal entry:', error);
      SecurityAudit.log('JOURNAL_DELETE_ERROR', { entryId: id, error: String(error) });
    }
  }

  /**
   * Search journal entries (content is decrypted for search)
   */
  static searchEntries(query: string): any[] {
    const entries = this.getAllEntries();
    const searchTerm = query.toLowerCase();
    
    return Object.entries(entries)
      .map(([id, entry]) => ({ id, ...entry }))
      .filter(entry => 
        entry.title?.toLowerCase().includes(searchTerm) ||
        entry.content?.toLowerCase().includes(searchTerm) ||
        entry.tags?.some((tag: string) => tag.toLowerCase().includes(searchTerm))
      )
      .sort((a, b) => b.lastModified - a.lastModified);
  }

  /**
   * Export all journal data for user (decrypted)
   */
  static exportData(): any {
    const entries = this.getAllEntries();
    return {
      type: 'philo-space-journal',
      version: '1.0',
      exportDate: new Date().toISOString(),
      entries: entries
    };
  }

  /**
   * Clear all journal data (for privacy compliance)
   */
  static clearAll(): void {
    try {
      SecurityManager.storage.removeItem(this.JOURNAL_KEY);
      SecurityAudit.log('JOURNAL_CLEARED', { reason: 'user_request' });
    } catch (error) {
      console.error('Failed to clear journal:', error);
      SecurityAudit.log('JOURNAL_CLEAR_ERROR', { error: String(error) });
    }
  }
}

/**
 * Secure dialogue history management
 */
export class SecureDialogueStorage {
  private static readonly DIALOGUE_KEY = 'philo-dialogue-sessions';

  /**
   * Save dialogue session with privacy measures
   */
  static saveSession(sessionData: {
    id: string;
    philosopher: string;
    messages: any[];
    timestamp: number;
    metadata?: any;
  }): void {
    try {
      const sessions = this.getAllSessions();
      
      // Sanitize sensitive data before storage
      const sanitizedData = {
        ...sessionData,
        messages: sessionData.messages.map(msg => ({
          ...msg,
          // Remove any potential PII from messages
          content: SecurityManager.sanitizeHTML(msg.content || '')
        })),
        lastModified: Date.now()
      };

      sessions[sessionData.id] = sanitizedData;
      
      // Store with encryption
      SecurityManager.storage.setItem(this.DIALOGUE_KEY, sessions, true);
      SecurityAudit.log('DIALOGUE_SESSION_SAVED', { 
        sessionId: sessionData.id, 
        philosopher: sessionData.philosopher,
        encrypted: true 
      });
    } catch (error) {
      console.error('Failed to save dialogue session:', error);
      SecurityAudit.log('DIALOGUE_SAVE_ERROR', { 
        sessionId: sessionData.id, 
        error: String(error) 
      });
    }
  }

  /**
   * Get all dialogue sessions
   */
  static getAllSessions(): Record<string, any> {
    try {
      const sessions = SecurityManager.storage.getItem(this.DIALOGUE_KEY, true);
      return sessions || {};
    } catch (error) {
      console.error('Failed to load dialogue sessions:', error);
      SecurityAudit.log('DIALOGUE_LOAD_ERROR', { error: String(error) });
      return {};
    }
  }

  /**
   * Get specific dialogue session
   */
  static getSession(id: string): any | null {
    const sessions = this.getAllSessions();
    return sessions[id] || null;
  }

  /**
   * Delete dialogue session
   */
  static deleteSession(id: string): void {
    try {
      const sessions = this.getAllSessions();
      delete sessions[id];
      
      SecurityManager.storage.setItem(this.DIALOGUE_KEY, sessions, true);
      SecurityAudit.log('DIALOGUE_SESSION_DELETED', { sessionId: id });
    } catch (error) {
      console.error('Failed to delete dialogue session:', error);
      SecurityAudit.log('DIALOGUE_DELETE_ERROR', { sessionId: id, error: String(error) });
    }
  }

  /**
   * Get sessions by philosopher
   */
  static getSessionsByPhilosopher(philosopher: string): any[] {
    const sessions = this.getAllSessions();
    
    return Object.entries(sessions)
      .map(([id, session]) => ({ id, ...session }))
      .filter(session => session.philosopher === philosopher)
      .sort((a, b) => b.lastModified - a.lastModified);
  }

  /**
   * Clear all dialogue data
   */
  static clearAll(): void {
    try {
      SecurityManager.storage.removeItem(this.DIALOGUE_KEY);
      SecurityAudit.log('DIALOGUE_CLEARED', { reason: 'user_request' });
    } catch (error) {
      console.error('Failed to clear dialogues:', error);
      SecurityAudit.log('DIALOGUE_CLEAR_ERROR', { error: String(error) });
    }
  }
}

/**
 * General secure app settings
 */
export class SecureAppSettings {
  private static readonly SETTINGS_KEY = 'philo-app-settings';

  static saveSetting(key: string, value: any): void {
    try {
      const settings = this.getAllSettings();
      settings[key] = {
        value,
        timestamp: Date.now()
      };
      
      SecurityManager.storage.setItem(this.SETTINGS_KEY, settings, false);
      SecurityAudit.log('SETTING_SAVED', { key, encrypted: false });
    } catch (error) {
      console.error('Failed to save setting:', error);
      SecurityAudit.log('SETTING_SAVE_ERROR', { key, error: String(error) });
    }
  }

  static getSetting(key: string, defaultValue?: any): any {
    try {
      const settings = this.getAllSettings();
      return settings[key]?.value ?? defaultValue;
    } catch (error) {
      console.error('Failed to get setting:', error);
      return defaultValue;
    }
  }

  static getAllSettings(): Record<string, any> {
    try {
      const settings = SecurityManager.storage.getItem(this.SETTINGS_KEY, false);
      return settings || {};
    } catch (error) {
      console.error('Failed to load settings:', error);
      return {};
    }
  }

  static clearAll(): void {
    try {
      SecurityManager.storage.removeItem(this.SETTINGS_KEY);
      SecurityAudit.log('SETTINGS_CLEARED', { reason: 'user_request' });
    } catch (error) {
      console.error('Failed to clear settings:', error);
    }
  }
}