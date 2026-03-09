// BYOK (Bring Your Own Key) Management
//
// Storage split (security boundary):
//   sessionStorage  ← encrypted API key  (auto-wiped when tab/browser closes)
//   localStorage    ← provider, model, endpoint preferences  (harmless to persist)
//
// The API key is NEVER written to localStorage. Users must re-enter it
// each session. This prevents key leakage through shared devices / browser history.

export type ModelProvider = 'anthropic' | 'google' | 'openai' | 'grok' | 'llama' | 'custom';

export interface BYOKSettings {
  provider: ModelProvider;
  apiKey: string;          // always plaintext in memory — encrypted in sessionStorage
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
  version: 3;               // v1 = plaintext localStorage, v2 = encrypted localStorage, v3 = encrypted sessionStorage
}

// What sits in sessionStorage (api key only)
interface StoredSession {
  encryptedApiKey: string;  // base64(iv + ciphertext)
}

// ── Crypto helpers ────────────────────────────────────────────────────────────

const SALT_KEY = 'philoSpace_deviceSalt';
const PBKDF2_ITERATIONS = 100_000;

/** Get or create the device-scoped salt used for key derivation. */
function getDeviceSalt(): Uint8Array {
  const stored = localStorage.getItem(SALT_KEY);
  if (stored) {
    return Uint8Array.from(atob(stored), c => c.charCodeAt(0));
  }
  const salt = crypto.getRandomValues(new Uint8Array(16));
  localStorage.setItem(SALT_KEY, btoa(String.fromCharCode(...Array.from(salt))));
  return salt;
}

/** Derive an AES-GCM CryptoKey from the device salt using PBKDF2. */
async function deriveKey(): Promise<CryptoKey> {
  const salt = getDeviceSalt();
  const keyMaterial = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode('philoSpace-byok-v2'),
    { name: 'PBKDF2' },
    false,
    ['deriveKey']
  );
  return crypto.subtle.deriveKey(
    { name: 'PBKDF2', salt: salt.buffer as ArrayBuffer, iterations: PBKDF2_ITERATIONS, hash: 'SHA-256' },
    keyMaterial,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt']
  );
}

/** Encrypt a plaintext string. Returns base64(iv ‖ ciphertext). */
async function encrypt(plaintext: string): Promise<string> {
  const key = await deriveKey();
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const ciphertext = await crypto.subtle.encrypt(
    { name: 'AES-GCM', iv },
    key,
    new TextEncoder().encode(plaintext)
  );
  const combined = new Uint8Array(iv.byteLength + ciphertext.byteLength);
  combined.set(iv, 0);
  combined.set(new Uint8Array(ciphertext), iv.byteLength);
  return btoa(String.fromCharCode(...Array.from(combined)));
}

/** Decrypt a base64(iv ‖ ciphertext) string back to plaintext. */
async function decrypt(encoded: string): Promise<string> {
  const key = await deriveKey();
  const combined = Uint8Array.from(atob(encoded), c => c.charCodeAt(0));
  const iv = combined.slice(0, 12);
  const ciphertext = combined.slice(12);
  const plaintext = await crypto.subtle.decrypt(
    { name: 'AES-GCM', iv },
    key,
    ciphertext
  );
  return new TextDecoder().decode(plaintext);
}

// ── Storage keys ──────────────────────────────────────────────────────────────

const PREFS_KEY = 'philoSpace_byokPrefs';    // localStorage  — preferences only
const SESSION_KEY = 'philoSpace_byokSession';  // sessionStorage — encrypted API key
// Legacy key from v1/v2 — used only for migration then immediately removed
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
   * Read preferences from localStorage and API key from sessionStorage.
   * API key is empty if the user hasn't entered it this session.
   */
  static async getSettings(): Promise<BYOKSettings> {
    try {
      // Load non-sensitive preferences from localStorage
      const storedPrefs = localStorage.getItem(PREFS_KEY);
      const prefs = storedPrefs ? JSON.parse(storedPrefs) as StoredPreferences : null;

      // Load encrypted API key from sessionStorage (session-only)
      let apiKey = '';
      const storedSession = sessionStorage.getItem(SESSION_KEY);
      if (storedSession) {
        try {
          const session = JSON.parse(storedSession) as StoredSession;
          apiKey = await decrypt(session.encryptedApiKey);
        } catch {
          // Decryption failed — wipe the corrupt session entry
          console.warn('[BYOK] Failed to decrypt session API key — clearing');
          sessionStorage.removeItem(SESSION_KEY);
        }
      }

      return {
        provider: prefs?.provider ?? 'anthropic',
        apiKey,
        modelName: prefs?.modelName ?? '',
        customModelName: prefs?.customModelName ?? '',
        customEndpoint: prefs?.customEndpoint ?? ''
      };
    } catch {
      console.warn('[BYOK] Failed to load settings, using defaults');
      return this.getDefaultSettings();
    }
  }

  /**
   * Synchronous settings read for backward-compat code that cannot await.
   * Returns preferences WITHOUT the API key (always empty — key requires async decrypt).
   * Prefer getSettings() wherever possible.
   */
  static getSettingsSync(): Omit<BYOKSettings, 'apiKey'> & { apiKey: '' } {
    try {
      const stored = localStorage.getItem(PREFS_KEY);
      if (!stored) return { ...this.getDefaultSettings(), apiKey: '' };
      const parsed = JSON.parse(stored);
      return {
        provider: parsed.provider ?? 'anthropic',
        apiKey: '',
        modelName: parsed.modelName ?? '',
        customModelName: parsed.customModelName ?? '',
        customEndpoint: parsed.customEndpoint ?? ''
      };
    } catch {
      return { ...this.getDefaultSettings(), apiKey: '' };
    }
  }

  /**
   * Save settings:
   *   - API key  → sessionStorage (encrypted, session-scoped)
   *   - rest     → localStorage   (non-sensitive preferences)
   */
  static async updateSettings(settings: Partial<BYOKSettings>): Promise<void> {
    try {
      const current = await this.getSettings();
      const merged: BYOKSettings = { ...current, ...settings };

      // Persist non-sensitive preferences to localStorage
      const toStorePrefs: StoredPreferences = {
        version: 3,
        provider: merged.provider,
        modelName: merged.modelName,
        customModelName: merged.customModelName,
        customEndpoint: merged.customEndpoint
      };
      localStorage.setItem(PREFS_KEY, JSON.stringify(toStorePrefs));

      // Persist encrypted API key to sessionStorage only
      if (merged.apiKey) {
        const encryptedApiKey = await encrypt(merged.apiKey);
        const toStoreSession: StoredSession = { encryptedApiKey };
        sessionStorage.setItem(SESSION_KEY, JSON.stringify(toStoreSession));
      } else {
        sessionStorage.removeItem(SESSION_KEY);
      }
    } catch (error) {
      console.error('[BYOK] Failed to update settings:', error);
    }
  }

  static async clearSettings(): Promise<void> {
    try {
      localStorage.removeItem(PREFS_KEY);
      sessionStorage.removeItem(SESSION_KEY);
    } catch (error) {
      console.error('[BYOK] Failed to clear settings:', error);
    }
  }

  static async hasApiKey(): Promise<boolean> {
    const settings = await this.getSettings();
    return settings.apiKey.length > 0;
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
 * - Removes any API key previously persisted in localStorage (v1/v2 migration)
 * - Migrates non-sensitive preferences to the new PREFS_KEY format
 */
export async function initializeBYOK(): Promise<void> {
  const legacy = localStorage.getItem(LEGACY_KEY);
  if (legacy) {
    try {
      const parsed = JSON.parse(legacy);

      // Always remove the legacy entry — it may contain a plaintext or encrypted key in localStorage
      localStorage.removeItem(LEGACY_KEY);
      console.info('[BYOK] Removed legacy settings from localStorage.');

      // Migrate non-sensitive preferences to the new key (if not already migrated)
      if (!localStorage.getItem(PREFS_KEY)) {
        const prefs: StoredPreferences = {
          version: 3,
          provider: parsed.provider ?? 'anthropic',
          modelName: parsed.modelName ?? '',
          customModelName: parsed.customModelName ?? '',
          customEndpoint: parsed.customEndpoint ?? ''
        };
        localStorage.setItem(PREFS_KEY, JSON.stringify(prefs));
        console.info('[BYOK] Migrated preferences to new storage format.');
      }

      // Do NOT migrate the API key — user must re-enter it this session
      console.info('[BYOK] API key cleared from persistent storage. User must re-enter this session.');
    } catch {
      localStorage.removeItem(LEGACY_KEY);
    }
  }
}
