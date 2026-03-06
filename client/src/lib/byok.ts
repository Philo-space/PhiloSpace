// BYOK (Bring Your Own Key) Management
// API keys are encrypted at rest using AES-GCM via the Web Crypto API.
// The encryption key is device-scoped: derived from a persistent salt stored
// in localStorage (not sensitive on its own) using PBKDF2. The actual API
// key is never written to storage in plaintext.

export type ModelProvider = 'anthropic' | 'google' | 'openai' | 'grok' | 'llama' | 'custom';

export interface BYOKSettings {
  provider: ModelProvider;
  apiKey: string;          // always plaintext in memory — encrypted on disk
  modelName?: string;
  customModelName?: string;
  customEndpoint?: string;
}

// StoredBYOKSettings is what actually sits in localStorage
interface StoredBYOKSettings {
  provider: ModelProvider;
  encryptedApiKey?: string;  // base64(iv + ciphertext)
  modelName?: string;
  customModelName?: string;
  customEndpoint?: string;
  version: 2;               // schema version — v1 was plaintext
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
  // Use a fixed passphrase combined with the device salt — the security comes
  // entirely from the salt being unique per device/browser profile.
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
  // Combine iv + ciphertext into one buffer for storage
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

// ── BYOKManager ───────────────────────────────────────────────────────────────

export class BYOKManager {
  private static readonly STORAGE_KEY = 'philoSpace_byokSettings';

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
   * Read settings from storage and decrypt the API key.
   * Falls back to defaults on any parse or decryption error.
   */
  static async getSettings(): Promise<BYOKSettings> {
    try {
      const stored = localStorage.getItem(this.STORAGE_KEY);
      if (!stored) return this.getDefaultSettings();

      const parsed = JSON.parse(stored) as StoredBYOKSettings;

      // Migrate legacy plaintext v1 records
      if ((parsed as any).version !== 2) {
        const legacyKey = (parsed as any).apiKey || '';
        const migrated = await this.updateSettings({ ...(parsed as any), apiKey: legacyKey });
        return {
          provider: parsed.provider ?? 'anthropic',
          apiKey: legacyKey,
          modelName: parsed.modelName ?? '',
          customModelName: parsed.customModelName ?? '',
          customEndpoint: parsed.customEndpoint ?? ''
        };
      }

      let apiKey = '';
      if (parsed.encryptedApiKey) {
        try {
          apiKey = await decrypt(parsed.encryptedApiKey);
        } catch {
          // Key decryption failed (e.g. different device salt) — clear and start fresh
          console.warn('[BYOK] Failed to decrypt API key — clearing stored key');
          await this.clearSettings();
          return this.getDefaultSettings();
        }
      }

      return {
        provider: parsed.provider ?? 'anthropic',
        apiKey,
        modelName: parsed.modelName ?? '',
        customModelName: parsed.customModelName ?? '',
        customEndpoint: parsed.customEndpoint ?? ''
      };
    } catch {
      console.warn('[BYOK] Failed to load settings, using defaults');
      return this.getDefaultSettings();
    }
  }

  /**
   * Synchronous settings read for backward-compat code that cannot await.
   * Returns plaintext settings WITHOUT the API key (empty string).
   * Prefer getSettings() async wherever possible.
   */
  static getSettingsSync(): Omit<BYOKSettings, 'apiKey'> & { apiKey: '' } {
    try {
      const stored = localStorage.getItem(this.STORAGE_KEY);
      if (!stored) return { ...this.getDefaultSettings(), apiKey: '' };
      const parsed = JSON.parse(stored);
      return {
        provider: parsed.provider ?? 'anthropic',
        apiKey: '',  // never returned in sync mode — avoids plaintext exposure
        modelName: parsed.modelName ?? '',
        customModelName: parsed.customModelName ?? '',
        customEndpoint: parsed.customEndpoint ?? ''
      };
    } catch {
      return { ...this.getDefaultSettings(), apiKey: '' };
    }
  }

  /** Encrypt the API key and persist all settings. */
  static async updateSettings(settings: Partial<BYOKSettings>): Promise<void> {
    try {
      const current = await this.getSettings();
      const merged: BYOKSettings = { ...current, ...settings };

      const encryptedApiKey = merged.apiKey
        ? await encrypt(merged.apiKey)
        : undefined;

      const toStore: StoredBYOKSettings = {
        version: 2,
        provider: merged.provider,
        encryptedApiKey,
        modelName: merged.modelName,
        customModelName: merged.customModelName,
        customEndpoint: merged.customEndpoint
      };

      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(toStore));
    } catch (error) {
      console.error('[BYOK] Failed to update settings:', error);
    }
  }

  static async clearSettings(): Promise<void> {
    try {
      localStorage.removeItem(this.STORAGE_KEY);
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

// Initialize BYOK settings on app load (migrate legacy plaintext if present)
export async function initializeBYOK(): Promise<void> {
  const stored = localStorage.getItem('philoSpace_byokSettings');
  if (!stored) return;
  try {
    const parsed = JSON.parse(stored);
    // Trigger migration of any v1 plaintext record
    if (parsed.version !== 2 && parsed.apiKey) {
      console.info('[BYOK] Migrating plaintext API key to encrypted storage...');
      await BYOKManager.updateSettings({ apiKey: parsed.apiKey });
      console.info('[BYOK] Migration complete. API key is now encrypted at rest.');
    }
  } catch {
    // Corrupt record — clear it
    localStorage.removeItem('philoSpace_byokSettings');
  }
}
