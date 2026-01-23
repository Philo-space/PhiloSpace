// BYOK (Bring Your Own Key) Management

export type ModelProvider = 'anthropic' | 'google' | 'openai' | 'grok' | 'llama' | 'custom';

export interface BYOKSettings {
  provider: ModelProvider;
  apiKey: string;
  modelName?: string;
  customModelName?: string;
  customEndpoint?: string;
}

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

  static getSettings(): BYOKSettings {
    try {
      const stored = localStorage.getItem(this.STORAGE_KEY);
      if (stored) {
        return { ...this.getDefaultSettings(), ...JSON.parse(stored) };
      }
    } catch (error) {
      console.warn('Failed to load BYOK settings, using defaults');
    }
    return this.getDefaultSettings();
  }

  static updateSettings(settings: Partial<BYOKSettings>): void {
    try {
      const current = this.getSettings();
      const updated = { ...current, ...settings };
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(updated));
    } catch (error) {
      console.error('Failed to update BYOK settings:', error);
    }
  }

  static clearSettings(): void {
    try {
      localStorage.removeItem(this.STORAGE_KEY);
    } catch (error) {
      console.error('Failed to clear BYOK settings:', error);
    }
  }

  static hasApiKey(): boolean {
    const settings = this.getSettings();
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
    if (apiKey.length <= 8) {
      return '********';
    }
    return apiKey.slice(0, 4) + '********' + apiKey.slice(-4);
  }
}

// Initialize BYOK settings on app load
export function initializeBYOK(): void {
  // Set default BYOK settings if not already set
  if (!localStorage.getItem(BYOKManager['STORAGE_KEY'])) {
    BYOKManager.updateSettings(BYOKManager.getDefaultSettings());
  }
}
