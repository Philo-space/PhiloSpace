// Privacy and Security Management for Independent Operation

export interface PrivacySettings {
  dataRetention: 'local-only' | 'session-only' | 'none';
  analytics: boolean;
  crashReporting: boolean;
  aiConversationHistory: boolean;
  journalBackup: boolean;
}

export class PrivacyManager {
  private static readonly STORAGE_KEY = 'philoSpace_privacySettings';
  private static readonly DATA_RETENTION_KEY = 'philoSpace_dataRetention';

  static getDefaultSettings(): PrivacySettings {
    return {
      dataRetention: 'local-only',
      analytics: false,
      crashReporting: false,
      aiConversationHistory: true,
      journalBackup: true
    };
  }

  static getSettings(): PrivacySettings {
    try {
      const stored = localStorage.getItem(this.STORAGE_KEY);
      if (stored) {
        return { ...this.getDefaultSettings(), ...JSON.parse(stored) };
      }
    } catch (error) {
      console.warn('Failed to load privacy settings, using defaults');
    }
    return this.getDefaultSettings();
  }

  static updateSettings(settings: Partial<PrivacySettings>): void {
    try {
      const current = this.getSettings();
      const updated = { ...current, ...settings };
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(updated));

      // Apply data retention policy immediately
      this.applyDataRetentionPolicy(updated.dataRetention);
    } catch (error) {
      console.error('Failed to update privacy settings:', error);
    }
  }

  static applyDataRetentionPolicy(policy: string): void {
    switch (policy) {
      case 'none':
        this.clearAllData();
        break;
      case 'session-only':
        // Data will be cleared on browser close (handled by sessionStorage)
        this.migrateToSessionStorage();
        break;
      case 'local-only':
        // Keep data in localStorage (default)
        break;
    }
  }

  static clearAllData(): void {
    try {
      localStorage.removeItem('philoSpace_dialogues');
      localStorage.removeItem('philoSpace_notes');
      localStorage.removeItem('philoSpace_dataRetention');
      sessionStorage.clear();
    } catch (error) {
      console.error('Failed to clear data:', error);
    }
  }

  static migrateToSessionStorage(): void {
    try {
      const dialogues = localStorage.getItem('philoSpace_dialogues');
      const notes = localStorage.getItem('philoSpace_notes');

      if (dialogues) {
        sessionStorage.setItem('philoSpace_dialogues', dialogues);
        localStorage.removeItem('philoSpace_dialogues');
      }

      if (notes) {
        sessionStorage.setItem('philoSpace_notes', notes);
        localStorage.removeItem('philoSpace_notes');
      }
    } catch (error) {
      console.error('Failed to migrate to session storage:', error);
    }
  }

  static getSecureStorage(): Storage {
    const settings = this.getSettings();
    return settings.dataRetention === 'session-only' ? sessionStorage : localStorage;
  }

  static isDataCollectionEnabled(): boolean {
    const settings = this.getSettings();
    return settings.analytics || settings.crashReporting;
  }

  static getDataRetentionInfo(): string {
    const settings = this.getSettings();
    switch (settings.dataRetention) {
      case 'none':
        return 'No data is stored';
      case 'session-only':
        return 'Data deleted when you close the browser';
      case 'local-only':
        return 'Data stored locally on your device only';
      default:
        return 'Local storage only';
    }
  }
}

// Security utilities for independent operation
export class SecurityManager {
  static sanitizeInput(input: string): string {
    // Basic XSS prevention
    return input
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#x27;')
      .replace(/\//g, '&#x2F;');
  }

  static generateSecureId(): string {
    // Generate cryptographically secure random ID
    if (crypto && crypto.getRandomValues) {
      const array = new Uint8Array(16);
      crypto.getRandomValues(array);
      return Array.from(array, byte => byte.toString(16).padStart(2, '0')).join('');
    }
    // Fallback for older browsers
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
  }

  static async hashData(data: string): Promise<string> {
    // SHA-256 via Web Crypto API — collision-resistant and available in all
    // modern browsers and Capacitor's WebView.
    const encoder = new TextEncoder();
    const buffer = await crypto.subtle.digest('SHA-256', encoder.encode(data));
    return Array.from(new Uint8Array(buffer))
      .map(b => b.toString(16).padStart(2, '0'))
      .join('');
  }
}

// Initialize privacy settings on app load
export function initializePrivacy(): void {
  // Set default privacy settings if not already set
  if (!localStorage.getItem(PrivacyManager['STORAGE_KEY'])) {
    PrivacyManager.updateSettings(PrivacyManager.getDefaultSettings());
  }

  // Apply current data retention policy
  const settings = PrivacyManager.getSettings();
  PrivacyManager.applyDataRetentionPolicy(settings.dataRetention);
}