// AI Usage Tracking & Budget Management System
// Tracks token usage, calculates costs, and enforces budget limits

import { BYOKManager, type ModelProvider } from './byok';

// Token pricing per 1K tokens (in USD)
export const TOKEN_PRICING: Record<ModelProvider, Record<string, { input: number; output: number }>> = {
  anthropic: {
    'claude-3-5-sonnet-20241022': { input: 3.00, output: 15.00 },
    'claude-3-5-haiku-20241022': { input: 0.25, output: 1.25 },
    'claude-3-opus-20240229': { input: 15.00, output: 75.00 },
    'claude-sonnet-4': { input: 3.00, output: 15.00 },
    'claude-opus-4.1': { input: 15.00, output: 75.00 },
    'claude-sonnet-4.5': { input: 3.00, output: 15.00 },
    'claude-haiku-4.5': { input: 0.25, output: 1.25 },
    'claude-opus-4.5': { input: 15.00, output: 75.00 },
    'default': { input: 3.00, output: 15.00 }
  },
  google: {
    'gemini-1.5-pro': { input: 1.25, output: 5.00 },
    'gemini-1.5-flash': { input: 0.075, output: 0.30 },
    'gemini-2.5-flash': { input: 0.075, output: 0.30 },
    'gemini-2.5-flash-lite': { input: 0.05, output: 0.20 },
    'gemini-2.5-pro': { input: 1.25, output: 5.00 },
    'gemini-3-pro': { input: 1.50, output: 6.00 },
    'default': { input: 1.25, output: 5.00 }
  },
  openai: {
    'gpt-4o': { input: 2.50, output: 10.00 },
    'gpt-4o-mini': { input: 0.15, output: 0.60 },
    'gpt-4.1': { input: 2.50, output: 10.00 },
    'gpt-4-turbo': { input: 10.00, output: 30.00 },
    'gpt-oss-120b': { input: 5.00, output: 15.00 },
    'gpt-5': { input: 5.00, output: 20.00 },
    'gpt-5.1': { input: 5.00, output: 20.00 },
    'gpt-5-mini': { input: 1.00, output: 4.00 },
    'gpt-5-nano': { input: 0.50, output: 2.00 },
    'gpt-5-pro': { input: 10.00, output: 40.00 },
    'default': { input: 2.50, output: 10.00 }
  },
  grok: {
    'grok-beta': { input: 5.00, output: 15.00 },
    'grok-2': { input: 2.00, output: 10.00 },
    'grok-3': { input: 3.00, output: 15.00 },
    'grok-3-mini': { input: 1.00, output: 5.00 },
    'grok-4': { input: 5.00, output: 20.00 },
    'grok-4-thinking': { input: 10.00, output: 40.00 },
    'grok-4-heavy': { input: 15.00, output: 60.00 },
    'default': { input: 5.00, output: 15.00 }
  },
  llama: {
    'meta-llama/Llama-3.2': { input: 0.22, output: 0.22 },
    'meta-llama/Llama-3.3-70B-Instruct-Turbo': { input: 0.88, output: 0.88 },
    'meta-llama/Llama-4-Scout': { input: 1.00, output: 1.00 },
    'meta-llama/Llama-4-Maverick': { input: 1.50, output: 1.50 },
    'default': { input: 0.88, output: 0.88 }
  },
  custom: {
    'default': { input: 1.00, output: 3.00 }
  }
};

export interface UsageRecord {
  timestamp: number;
  inputTokens: number;
  outputTokens: number;
  cost: number;
  provider: ModelProvider;
  model: string;
}

export interface DailyUsage {
  date: string; // YYYY-MM-DD format
  inputTokens: number;
  outputTokens: number;
  totalCost: number;
  requestCount: number;
}

export interface UsageStats {
  today: DailyUsage;
  thisWeek: { inputTokens: number; outputTokens: number; totalCost: number; requestCount: number };
  thisMonth: { inputTokens: number; outputTokens: number; totalCost: number; requestCount: number };
  allTime: { inputTokens: number; outputTokens: number; totalCost: number; requestCount: number };
}

export interface BudgetSettings {
  monthlyLimit: number; // in USD
  warningThreshold: number; // percentage (0-100)
  enabled: boolean;
}

export interface UsageData {
  dailyUsage: DailyUsage[];
  budgetSettings: BudgetSettings;
  lastUpdated: number;
}

const STORAGE_KEY = 'philoSpace_usageData';
const DEFAULT_BUDGET: BudgetSettings = {
  monthlyLimit: 10.00, // $10 default
  warningThreshold: 80,
  enabled: true
};

export class UsageTracker {
  private static instance: UsageTracker;
  private data: UsageData;
  private listeners: Set<() => void> = new Set();

  private constructor() {
    this.data = this.loadData();
    this.cleanupOldData();
  }

  static getInstance(): UsageTracker {
    if (!UsageTracker.instance) {
      UsageTracker.instance = new UsageTracker();
    }
    return UsageTracker.instance;
  }

  private loadData(): UsageData {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        return {
          dailyUsage: parsed.dailyUsage || [],
          budgetSettings: { ...DEFAULT_BUDGET, ...parsed.budgetSettings },
          lastUpdated: parsed.lastUpdated || Date.now()
        };
      }
    } catch (error) {
      console.warn('Failed to load usage data, using defaults');
    }
    return {
      dailyUsage: [],
      budgetSettings: DEFAULT_BUDGET,
      lastUpdated: Date.now()
    };
  }

  private saveData(): void {
    try {
      this.data.lastUpdated = Date.now();
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.data));
      this.notifyListeners();
    } catch (error) {
      console.error('Failed to save usage data:', error);
    }
  }

  private cleanupOldData(): void {
    // Keep only last 90 days of data
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - 90);
    const cutoffStr = cutoffDate.toISOString().split('T')[0];

    this.data.dailyUsage = this.data.dailyUsage.filter(d => d.date >= cutoffStr);
    this.saveData();
  }

  private getTodayKey(): string {
    return new Date().toISOString().split('T')[0];
  }

  private getWeekStart(): string {
    const now = new Date();
    const dayOfWeek = now.getDay();
    const diff = now.getDate() - dayOfWeek + (dayOfWeek === 0 ? -6 : 1); // Adjust for Monday start
    const monday = new Date(now.setDate(diff));
    return monday.toISOString().split('T')[0];
  }

  private getMonthStart(): string {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-01`;
  }

  // Estimate tokens from text (rough approximation: ~4 chars per token)
  estimateTokens(text: string): number {
    return Math.ceil(text.length / 4);
  }

  // Get pricing for current provider/model
  getPricing(): { input: number; output: number } {
    const settings = BYOKManager.getSettingsSync(); // sync accessor is safe here
    const providerPricing = TOKEN_PRICING[settings.provider] || TOKEN_PRICING.custom;
    const modelName = settings.modelName || 'default';
    return providerPricing[modelName] || providerPricing['default'];
  }

  // Calculate cost for a given token count
  calculateCost(inputTokens: number, outputTokens: number): number {
    const pricing = this.getPricing();
    const inputCost = (inputTokens / 1000) * pricing.input;
    const outputCost = (outputTokens / 1000) * pricing.output;
    return inputCost + outputCost;
  }

  // Record usage from an API call
  // Now accepts optional actual token counts from API responses for accuracy
  recordUsage(inputText: string, outputText: string, actualInputTokens?: number, actualOutputTokens?: number): void {
    const settings = BYOKManager.getSettingsSync(); // sync accessor — API key not needed here

    // Use actual token counts if provided, otherwise estimate
    const inputTokens = actualInputTokens ?? this.estimateTokens(inputText);
    const outputTokens = actualOutputTokens ?? this.estimateTokens(outputText);
    const cost = this.calculateCost(inputTokens, outputTokens);

    const todayKey = this.getTodayKey();
    let todayUsage = this.data.dailyUsage.find(d => d.date === todayKey);

    if (!todayUsage) {
      todayUsage = {
        date: todayKey,
        inputTokens: 0,
        outputTokens: 0,
        totalCost: 0,
        requestCount: 0
      };
      this.data.dailyUsage.push(todayUsage);
    }

    todayUsage.inputTokens += inputTokens;
    todayUsage.outputTokens += outputTokens;
    todayUsage.totalCost += cost;
    todayUsage.requestCount += 1;

    this.saveData();

    const pricing = this.getPricing();
    const tokenSource = actualInputTokens !== undefined ? 'actual' : 'estimated';
    console.log(`[UsageTracker] Recorded (${tokenSource}):`, {
      inputTokens,
      outputTokens,
      pricing: { input: pricing.input, output: pricing.output },
      inputCost: (inputTokens / 1000) * pricing.input,
      outputCost: (outputTokens / 1000) * pricing.output,
      totalCost: cost,
      provider: settings.provider,
      model: settings.modelName
    });
  }

  // Get aggregated usage stats
  getStats(): UsageStats {
    const todayKey = this.getTodayKey();
    const weekStart = this.getWeekStart();
    const monthStart = this.getMonthStart();

    const today = this.data.dailyUsage.find(d => d.date === todayKey) || {
      date: todayKey,
      inputTokens: 0,
      outputTokens: 0,
      totalCost: 0,
      requestCount: 0
    };

    const thisWeek = this.data.dailyUsage
      .filter(d => d.date >= weekStart)
      .reduce((acc, d) => ({
        inputTokens: acc.inputTokens + d.inputTokens,
        outputTokens: acc.outputTokens + d.outputTokens,
        totalCost: acc.totalCost + d.totalCost,
        requestCount: acc.requestCount + d.requestCount
      }), { inputTokens: 0, outputTokens: 0, totalCost: 0, requestCount: 0 });

    const thisMonth = this.data.dailyUsage
      .filter(d => d.date >= monthStart)
      .reduce((acc, d) => ({
        inputTokens: acc.inputTokens + d.inputTokens,
        outputTokens: acc.outputTokens + d.outputTokens,
        totalCost: acc.totalCost + d.totalCost,
        requestCount: acc.requestCount + d.requestCount
      }), { inputTokens: 0, outputTokens: 0, totalCost: 0, requestCount: 0 });

    const allTime = this.data.dailyUsage.reduce((acc, d) => ({
      inputTokens: acc.inputTokens + d.inputTokens,
      outputTokens: acc.outputTokens + d.outputTokens,
      totalCost: acc.totalCost + d.totalCost,
      requestCount: acc.requestCount + d.requestCount
    }), { inputTokens: 0, outputTokens: 0, totalCost: 0, requestCount: 0 });

    return { today, thisWeek, thisMonth, allTime };
  }

  // Budget management
  getBudgetSettings(): BudgetSettings {
    return { ...this.data.budgetSettings };
  }

  updateBudgetSettings(settings: Partial<BudgetSettings>): void {
    this.data.budgetSettings = { ...this.data.budgetSettings, ...settings };
    this.saveData();
  }

  // Check if budget is exceeded
  isBudgetExceeded(): boolean {
    if (!this.data.budgetSettings.enabled) return false;
    const stats = this.getStats();
    return stats.thisMonth.totalCost >= this.data.budgetSettings.monthlyLimit;
  }

  // Check if approaching budget limit
  isApproachingLimit(): boolean {
    if (!this.data.budgetSettings.enabled) return false;
    const stats = this.getStats();
    const threshold = this.data.budgetSettings.monthlyLimit * (this.data.budgetSettings.warningThreshold / 100);
    return stats.thisMonth.totalCost >= threshold && !this.isBudgetExceeded();
  }

  // Get budget usage percentage
  getBudgetUsagePercent(): number {
    if (!this.data.budgetSettings.enabled || this.data.budgetSettings.monthlyLimit === 0) return 0;
    const stats = this.getStats();
    return Math.min((stats.thisMonth.totalCost / this.data.budgetSettings.monthlyLimit) * 100, 100);
  }

  // Get remaining budget
  getRemainingBudget(): number {
    const stats = this.getStats();
    return Math.max(this.data.budgetSettings.monthlyLimit - stats.thisMonth.totalCost, 0);
  }

  // Reset statistics
  resetStats(): void {
    this.data.dailyUsage = [];
    this.saveData();
  }

  // Add budget (increase limit)
  addBudget(amount: number): void {
    this.data.budgetSettings.monthlyLimit += amount;
    this.saveData();
  }

  // Subscribe to changes
  subscribe(listener: () => void): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  private notifyListeners(): void {
    this.listeners.forEach(listener => listener());
  }

  // Get daily usage for charts
  getDailyUsageHistory(days: number = 30): DailyUsage[] {
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - days);
    const cutoffStr = cutoffDate.toISOString().split('T')[0];

    return this.data.dailyUsage
      .filter(d => d.date >= cutoffStr)
      .sort((a, b) => a.date.localeCompare(b.date));
  }
}

// Export singleton instance
export const usageTracker = UsageTracker.getInstance();

// Helper functions for easy access
export function recordAIUsage(inputText: string, outputText: string, actualInputTokens?: number, actualOutputTokens?: number): void {
  usageTracker.recordUsage(inputText, outputText, actualInputTokens, actualOutputTokens);
}

export function checkBudget(): { allowed: boolean; message?: string } {
  if (usageTracker.isBudgetExceeded()) {
    return {
      allowed: false,
      message: 'Monthly budget exceeded. Please increase your budget in Settings to continue using AI features.'
    };
  }
  if (usageTracker.isApproachingLimit()) {
    const remaining = usageTracker.getRemainingBudget();
    return {
      allowed: true,
      message: `Warning: Approaching budget limit. $${remaining.toFixed(2)} remaining.`
    };
  }
  return { allowed: true };
}

export function getUsageStats(): UsageStats {
  return usageTracker.getStats();
}

export function getBudgetInfo(): {
  limit: number;
  used: number;
  remaining: number;
  percent: number;
  enabled: boolean;
} {
  const settings = usageTracker.getBudgetSettings();
  const stats = usageTracker.getStats();
  return {
    limit: settings.monthlyLimit,
    used: stats.thisMonth.totalCost,
    remaining: usageTracker.getRemainingBudget(),
    percent: usageTracker.getBudgetUsagePercent(),
    enabled: settings.enabled
  };
}
