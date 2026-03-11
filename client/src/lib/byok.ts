// BYOK (Bring Your Own Key) Management
//
// Storage split (security boundary):
//   In-Memory       ← API key (strictly memory-bound, evaporates on page reload/close)
//   localStorage    ← provider, model, endpoint preferences (harmless to persist)
//
// The API key is NEVER written to localStorage or sessionStorage. 
// Users must re-enter it each session AND each page reload. 
// This provides the absolute maximum security against key leakage.
// "Refresh and clear" perfectly achieved.

export type ModelProvider = 'anthropic' | 'google' | 'openai' | 'grok' | 'llama' | 'custom';

export interface BYOKSettings {
  provider: ModelProvider;
  apiKey: string;          // strictly in-memory
  modelName?: string;
  customModelName?: string;
  customEndpoint?: string;
}

// What sits in localStorage (NO api key here)
interface StoredPreferences {
  provider: ModelProvider;
  modelName?: string;
  customModelName?: string;
  customEndpoint?: string;
  version: 4;               // bumped to indicate purely memory-based API key handling
}

// ── In-Memory State ──────────────────────────────────────────────────────────

// Memory-bound API key. Will be completely destroyed when the JS context 
// unloads (e.g., page refresh, tab closed, browser closed).
let inMemoryApiKey: string = '';

// ── Storage keys ──────────────────────────────────────────────────────────────

const PREFS_KEY = 'philoSpace_byokPrefs';    // localStorage  — preferences only
// Legacy keys to clean up
const LEGACY_SESSION_KEY = 'philoSpace_byokSession';
const LEGACY_KEY = 'philoSpace_byokSettings';

// ── BYOKManager ───────────────────────────────────────────────────────────────

export class BYOKManager {

  static getDefaultSettings(): BYOKSettings {
    return {
      provider: 'anthropic',
      apiKey: '',
      modelName: '',
      customModelName: '',
      customEndpoint: ''
    };
  }

  /**
   * Read preferences from localStorage and API key from memory.
   */
  static async getSettings(): Promise<BYOKSettings> {
    return this.getSettingsSync(); // Everything is synchronous now
  }

  /**
   * Synchronous settings read. 
   */
  static getSettingsSync(): BYOKSettings {
    try {
      const storedPrefs = localStorage.getItem(PREFS_KEY);
      const prefs = storedPrefs ? JSON.parse(storedPrefs) as StoredPreferences : null;

      return {
        provider: prefs?.provider ?? 'anthropic',
        apiKey: inMemoryApiKey, // Pulled from volatile memory
        modelName: prefs?.modelName ?? '',
        customModelName: prefs?.customModelName ?? '',
        customEndpoint: prefs?.customEndpoint ?? ''
      };
    } catch {
      console.warn('[BYOK] Failed to load settings, using defaults');
      return { ...this.getDefaultSettings(), apiKey: inMemoryApiKey };
    }
  }

  /**
   * Save settings:
   *   - API key  → Memory only
   *   - rest     → localStorage   (non-sensitive preferences)
   */
  static async updateSettings(settings: Partial<BYOKSettings>): Promise<void> {
    try {
      const current = this.getSettingsSync();
      const merged: BYOKSettings = { ...current, ...settings };

      // Persist non-sensitive preferences to localStorage
      const toStorePrefs: StoredPreferences = {
        version: 4,
        provider: merged.provider,
        modelName: merged.modelName,
        customModelName: merged.customModelName,
        customEndpoint: merged.customEndpoint
      };
      localStorage.setItem(PREFS_KEY, JSON.stringify(toStorePrefs));

      // Keep API key strictly in memory
      if (settings.apiKey !== undefined) {
        inMemoryApiKey = settings.apiKey;
      }
    } catch (error) {
      console.error('[BYOK] Failed to update settings:', error);
    }
  }

  static async clearSettings(): Promise<void> {
    try {
      localStorage.removeItem(PREFS_KEY);
      inMemoryApiKey = '';
    } catch (error) {
      console.error('[BYOK] Failed to clear settings:', error);
    }
  }

  static async hasApiKey(): Promise<boolean> {
    return inMemoryApiKey.length > 0;
  }

  static getProviderName(provider: ModelProvider): string {
    const providerNames: Record<ModelProvider, string> = {
      anthropic: 'Anthropic',
      google: 'Google',
      openai: 'OpenAI',
      grok: 'Grok',
      llama: 'LLAMA',
      custom: 'Custom Model'
    };
    return providerNames[provider];
  }

  static maskApiKey(apiKey: string): string {
    if (apiKey.length <= 8) return '********';
    return apiKey.slice(0, 4) + '********' + apiKey.slice(-4);
  }
}

/**
 * Called on app startup.
 * - Migrates non-sensitive preferences to the new PREFS_KEY format
 * - Cleans up any legacy storage keys that might contain sensitive data
 */
export async function initializeBYOK(): Promise<void> {
  // 1. Clean up legacy sessionStorage key 
  sessionStorage.removeItem(LEGACY_SESSION_KEY);

  // 2. Clean up legacy localStorage key
  const legacy = localStorage.getItem(LEGACY_KEY);
  if (legacy) {
    try {
      const parsed = JSON.parse(legacy);

      localStorage.removeItem(LEGACY_KEY);
      console.info('[BYOK] Removed legacy settings from localStorage.');

      // Migrate non-sensitive preferences to the new key (if not already migrated)
      if (!localStorage.getItem(PREFS_KEY)) {
        const prefs: StoredPreferences = {
          version: 4,
          provider: parsed.provider ?? 'anthropic',
          modelName: parsed.modelName ?? '',
          customModelName: parsed.customModelName ?? '',
          customEndpoint: parsed.customEndpoint ?? ''
        };
        localStorage.setItem(PREFS_KEY, JSON.stringify(prefs));
        console.info('[BYOK] Migrated preferences to new storage format.');
      }
    } catch {
      localStorage.removeItem(LEGACY_KEY);
    }
  }
}
