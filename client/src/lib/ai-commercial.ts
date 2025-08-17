// Commercial AI Infrastructure for 5,000+ Concurrent Users
// Multi-provider, load balanced, enterprise-grade AI system

import { SecurityManager } from './privacy';

interface AIProvider {
  name: string;
  apiKey: string;
  baseUrl: string;
  model: string;
  rateLimit: number; // requests per minute
  cost: number; // cost per 1k tokens
  priority: number; // 1 = highest priority
  maxTokens: number;
}

interface QueuedRequest {
  id: string;
  messages: any[];
  philosopher: string;
  timestamp: number;
  retries: number;
  resolve: (value: string) => void;
  reject: (error: Error) => void;
}

// Commercial AI Provider Configuration
const AI_PROVIDERS: AIProvider[] = [
  // Primary: Together AI Paid Tier
  {
    name: 'together-paid',
    apiKey: import.meta.env.VITE_TOGETHER_API_KEY_PAID || '',
    baseUrl: 'https://api.together.xyz/v1',
    model: 'meta-llama/Llama-3.3-70B-Instruct-Turbo',
    rateLimit: 600, // 600 RPM on paid tier
    cost: 0.9, // $0.9 per 1M tokens
    priority: 1,
    maxTokens: 4096
  },
  // Secondary: OpenAI GPT-4
  {
    name: 'openai-gpt4',
    apiKey: import.meta.env.VITE_OPENAI_API_KEY || '',
    baseUrl: 'https://api.openai.com/v1',
    model: 'gpt-4-turbo-preview',
    rateLimit: 3000, // 3000 RPM
    cost: 10, // $10 per 1M tokens
    priority: 2,
    maxTokens: 4096
  },
  // Tertiary: Anthropic Claude
  {
    name: 'anthropic-claude',
    apiKey: import.meta.env.VITE_ANTHROPIC_API_KEY || '',
    baseUrl: 'https://api.anthropic.com/v1',
    model: 'claude-3-haiku-20240307',
    rateLimit: 4000, // 4000 RPM
    cost: 0.25, // $0.25 per 1M tokens
    priority: 3,
    maxTokens: 4096
  },
  // Backup: Groq (Fast inference)
  {
    name: 'groq-llama',
    apiKey: import.meta.env.VITE_GROQ_API_KEY || '',
    baseUrl: 'https://api.groq.com/openai/v1',
    model: 'llama-3.1-70b-versatile',
    rateLimit: 6000, // 6000 RPM
    cost: 0.59, // $0.59 per 1M tokens
    priority: 4,
    maxTokens: 4096
  }
];

class CommercialAIManager {
  private requestQueue: QueuedRequest[] = [];
  private providerUsage: Map<string, { count: number; lastReset: number }> = new Map();
  private processingQueue = false;
  private responseCache: Map<string, { response: string; timestamp: number }> = new Map();
  private readonly CACHE_DURATION = 10 * 60 * 1000; // 10 minutes
  private readonly MAX_QUEUE_SIZE = 10000;
  private readonly MAX_RETRIES = 3;

  constructor() {
    this.initializeProviders();
    this.startQueueProcessor();
    this.startUsageReset();
  }

  private initializeProviders() {
    AI_PROVIDERS.forEach(provider => {
      this.providerUsage.set(provider.name, { count: 0, lastReset: Date.now() });
    });
  }

  private startQueueProcessor() {
    setInterval(() => {
      if (!this.processingQueue && this.requestQueue.length > 0) {
        this.processQueue();
      }
    }, 100); // Process every 100ms
  }

  private startUsageReset() {
    setInterval(() => {
      const now = Date.now();
      this.providerUsage.forEach((usage, provider) => {
        if (now - usage.lastReset >= 60000) { // Reset every minute
          usage.count = 0;
          usage.lastReset = now;
        }
      });
    }, 60000);
  }

  private getCacheKey(philosopher: string, messages: any[]): string {
    const lastMessage = messages[messages.length - 1]?.content || '';
    return SecurityManager.hashData(`${philosopher}:${lastMessage}`);
  }

  private getCachedResponse(cacheKey: string): string | null {
    const cached = this.responseCache.get(cacheKey);
    if (cached && Date.now() - cached.timestamp < this.CACHE_DURATION) {
      return cached.response;
    }
    if (cached) {
      this.responseCache.delete(cacheKey);
    }
    return null;
  }

  private cacheResponse(cacheKey: string, response: string) {
    this.responseCache.set(cacheKey, {
      response,
      timestamp: Date.now()
    });
  }

  private generateFallbackResponse(philosopher: string): string {
    const fallbackResponses: { [key: string]: string } = {
      'aristotle': "I appreciate your inquiry, though I must note that our current discussion platform is experiencing some technical limitations. Perhaps we might explore this topic through the lens of practical wisdom and virtue ethics?",
      'plato': "While our dialogue is temporarily constrained by technical circumstances, let us consider how this very limitation might reflect the shadows on the cave wall - imperfect representations of deeper truths we seek to understand.",
      'socrates': "I find myself in an interesting position - knowing that I do not know, and now also constrained by the tools available to us. But tell me, what do you think is the most important question we should be exploring together?",
      'nietzsche': "How fascinating that even our technological tools reflect the will to power! Though limited, perhaps this constraint forces us to be more creative in our philosophical exploration.",
      'descartes': "I think, therefore I am - and I think our current technical limitations are an excellent opportunity to practice methodical doubt about our assumptions.",
      'kant': "Even with these practical limitations, we can still apply reason to examine the moral and philosophical dimensions of our discussion.",
      'hume': "Interesting how experience teaches us that even our technological systems have limitations. What can we learn from this about the nature of causation and belief?",
      'locke': "Perhaps this moment of limitation provides us with a blank slate to consider our ideas more carefully, free from external technological dependencies."
    };
    
    return fallbackResponses[philosopher.toLowerCase()] || 
           "I appreciate your question, though our dialogue system is currently experiencing limitations. Let us proceed with our philosophical inquiry using the reasoning and wisdom at our disposal.";
  }

  private getAvailableProvider(): AIProvider | null {
    const availableProviders = AI_PROVIDERS
      .filter(provider => {
        const usage = this.providerUsage.get(provider.name);
        const hasApiKey = provider.apiKey && provider.apiKey.trim() !== '';
        return usage && usage.count < provider.rateLimit && hasApiKey;
      })
      .sort((a, b) => a.priority - b.priority);

    // Debug logging to help identify issues
    if (availableProviders.length === 0) {
      console.warn('No available AI providers. Checking configurations:');
      AI_PROVIDERS.forEach(provider => {
        const usage = this.providerUsage.get(provider.name);
        const hasApiKey = provider.apiKey && provider.apiKey.trim() !== '';
        console.warn(`${provider.name}: hasApiKey=${hasApiKey}, usage=${usage?.count}/${provider.rateLimit}`);
      });
    }

    return availableProviders[0] || null;
  }

  private async makeProviderRequest(provider: AIProvider, messages: any[]): Promise<string> {
    const usage = this.providerUsage.get(provider.name)!;
    usage.count++;

    try {
      let response;
      
      if (provider.name.startsWith('together')) {
        response = await this.callTogetherAPI(provider, messages);
      } else if (provider.name.startsWith('openai')) {
        response = await this.callOpenAIAPI(provider, messages);
      } else if (provider.name.startsWith('anthropic')) {
        response = await this.callAnthropicAPI(provider, messages);
      } else if (provider.name.startsWith('groq')) {
        response = await this.callGroqAPI(provider, messages);
      } else {
        throw new Error(`Unknown provider: ${provider.name}`);
      }

      return response;
    } catch (error) {
      usage.count--; // Don't count failed requests
      throw error;
    }
  }

  private async callTogetherAPI(provider: AIProvider, messages: any[]): Promise<string> {
    const response = await fetch(`${provider.baseUrl}/chat/completions`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${provider.apiKey}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model: provider.model,
        messages,
        max_tokens: provider.maxTokens,
        temperature: 0.7,
        top_p: 0.9
      })
    });

    if (!response.ok) {
      throw new Error(`Together AI error: ${response.status}`);
    }

    const data = await response.json();
    return data.choices[0]?.message?.content || 'No response received';
  }

  private async callOpenAIAPI(provider: AIProvider, messages: any[]): Promise<string> {
    const response = await fetch(`${provider.baseUrl}/chat/completions`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${provider.apiKey}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model: provider.model,
        messages,
        max_tokens: provider.maxTokens,
        temperature: 0.7
      })
    });

    if (!response.ok) {
      throw new Error(`OpenAI error: ${response.status}`);
    }

    const data = await response.json();
    return data.choices[0]?.message?.content || 'No response received';
  }

  private async callAnthropicAPI(provider: AIProvider, messages: any[]): Promise<string> {
    // Convert messages format for Anthropic
    const systemMessage = messages.find(m => m.role === 'system')?.content || '';
    const userMessages = messages.filter(m => m.role !== 'system');
    
    const response = await fetch(`${provider.baseUrl}/messages`, {
      method: 'POST',
      headers: {
        'x-api-key': provider.apiKey,
        'Content-Type': 'application/json',
        'anthropic-version': '2023-06-01'
      },
      body: JSON.stringify({
        model: provider.model,
        max_tokens: provider.maxTokens,
        system: systemMessage,
        messages: userMessages
      })
    });

    if (!response.ok) {
      throw new Error(`Anthropic error: ${response.status}`);
    }

    const data = await response.json();
    return data.content[0]?.text || 'No response received';
  }

  private async callGroqAPI(provider: AIProvider, messages: any[]): Promise<string> {
    const response = await fetch(`${provider.baseUrl}/chat/completions`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${provider.apiKey}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model: provider.model,
        messages,
        max_tokens: provider.maxTokens,
        temperature: 0.7
      })
    });

    if (!response.ok) {
      throw new Error(`Groq error: ${response.status}`);
    }

    const data = await response.json();
    return data.choices[0]?.message?.content || 'No response received';
  }

  private async processQueue() {
    if (this.processingQueue || this.requestQueue.length === 0) return;
    
    this.processingQueue = true;
    
    while (this.requestQueue.length > 0) {
      const request = this.requestQueue.shift()!;
      
      try {
        // Check cache first
        const cacheKey = this.getCacheKey(request.philosopher, request.messages);
        const cachedResponse = this.getCachedResponse(cacheKey);
        
        if (cachedResponse) {
          request.resolve(cachedResponse);
          continue;
        }

        // Get available provider
        const provider = this.getAvailableProvider();
        
        if (!provider) {
          // No providers available, use fallback response for development
          if (request.retries < this.MAX_RETRIES) {
            request.retries++;
            setTimeout(() => {
              this.requestQueue.unshift(request);
            }, 1000);
          } else {
            // Provide a fallback response instead of throwing an error
            const fallbackResponse = this.generateFallbackResponse(request.philosopher);
            request.resolve(fallbackResponse);
          }
          continue;
        }

        // Make request
        const response = await this.makeProviderRequest(provider, request.messages);
        
        // Cache successful response
        this.cacheResponse(cacheKey, response);
        
        request.resolve(response);
        
      } catch (error) {
        if (request.retries < this.MAX_RETRIES) {
          request.retries++;
          this.requestQueue.push(request);
        } else {
          request.reject(error as Error);
        }
      }
      
      // Small delay to prevent overwhelming
      await new Promise(resolve => setTimeout(resolve, 10));
    }
    
    this.processingQueue = false;
  }

  public async sendMessage(philosopher: string, userMessage: string, messageHistory: any[]): Promise<string> {
    return new Promise((resolve, reject) => {
      if (this.requestQueue.length >= this.MAX_QUEUE_SIZE) {
        reject(new Error('Request queue is full. Please try again later.'));
        return;
      }

      const request: QueuedRequest = {
        id: SecurityManager.generateSecureId(),
        messages: [...messageHistory, { role: 'user', content: userMessage }],
        philosopher,
        timestamp: Date.now(),
        retries: 0,
        resolve,
        reject
      };

      this.requestQueue.push(request);
    });
  }

  public getSystemStatus() {
    const totalCapacity = AI_PROVIDERS.reduce((sum, provider) => sum + provider.rateLimit, 0);
    const currentUsage = Array.from(this.providerUsage.values())
      .reduce((sum, usage) => sum + usage.count, 0);
    
    return {
      totalCapacity,
      currentUsage,
      utilizationPercent: (currentUsage / totalCapacity) * 100,
      queueLength: this.requestQueue.length,
      cacheSize: this.responseCache.size,
      availableProviders: AI_PROVIDERS.filter(p => {
        const usage = this.providerUsage.get(p.name);
        return usage && usage.count < p.rateLimit && p.apiKey;
      }).length
    };
  }
}

// Global instance for commercial AI management
export const commercialAI = new CommercialAIManager();

// Export for use in dialogue hooks
export async function sendCommercialMessage(
  philosopher: string,
  userMessage: string,
  messageHistory: any[]
): Promise<string> {
  return commercialAI.sendMessage(philosopher, userMessage, messageHistory);
}

export function getCommercialAIStatus() {
  return commercialAI.getSystemStatus();
}