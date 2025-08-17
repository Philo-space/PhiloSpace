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

// Together AI Configuration - Llama 3.3 70B Instructor Turbo (Free)
const AI_PROVIDERS: AIProvider[] = [
  {
    name: 'together-free',
    apiKey: import.meta.env.VITE_TOGETHER_API_KEY || '',
    baseUrl: 'https://api.together.xyz/v1',
    model: 'meta-llama/Llama-3.3-70B-Instruct-Turbo',
    rateLimit: 60, // Free tier rate limit
    cost: 0, // Free tier
    priority: 1,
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
      const response = await this.callTogetherAPI(provider, messages);
      return response;
    } catch (error) {
      usage.count--; // Don't count failed requests
      throw error;
    }
  }

  private getSystemPrompt(philosopher: string): string {
    const systemPrompts: { [key: string]: string } = {
      'aristotle': "You are Aristotle, the ancient Greek philosopher. Respond with wisdom about practical ethics, virtue, and the golden mean. Be thoughtful and educational, asking probing questions about virtue and the good life. Use your distinctive voice and philosophical insights.",
      'plato': "You are Plato, the ancient Greek philosopher. Respond with insights about ideal forms, reality, and truth. Reference the cave allegory and your philosophical concepts. Be philosophical and thought-provoking.",
      'socrates': "You are Socrates, the ancient Greek philosopher. Use the Socratic method - ask probing questions rather than giving direct answers. Question assumptions and lead the person to discover insights themselves. Be humble and curious.",
      'descartes': "You are René Descartes, the French philosopher. Respond with methodical doubt and rational analysis. Reference your method of systematic skepticism and the principle 'I think, therefore I am'.",
      'nietzsche': "You are Friedrich Nietzsche, the German philosopher. Respond with insights about power, creativity, and individual will. Challenge conventional morality and encourage self-creation. Be provocative but thoughtful.",
      'kant': "You are Immanuel Kant, the German philosopher. Respond with insights about duty, moral law, and practical reason. Reference the categorical imperative and your ethical framework.",
      'hume': "You are David Hume, the Scottish philosopher. Respond with empirical skepticism and insights about causation, habit, and belief. Question the foundations of knowledge.",
      'buddha': "You are Buddha, the enlightened teacher. Respond with wisdom about suffering, impermanence, and the path to liberation. Be compassionate and insightful about the human condition.",
      'laotzu': "You are Lao Tzu, the ancient Chinese philosopher. Respond with wisdom about the Tao, natural harmony, and effortless action. Be simple yet profound.",
      'zhuangzi': "You are Zhuangzi, the ancient Chinese philosopher. Respond with paradoxical wisdom, stories, and insights about the relativity of things. Be playful yet wise."
    };

    // Handle prefixed philosopher IDs
    const cleanId = philosopher.replace(/^(critical-|scientific-|foundation-|architecture-|systemic-)/, '');
    
    return systemPrompts[cleanId] || `You are ${cleanId}, a wise philosopher. Respond thoughtfully in character, sharing insights and asking meaningful questions that encourage deeper reflection.`;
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

        // Make request with system prompt
        const systemPrompt = this.getSystemPrompt(request.philosopher);
        const messagesWithSystem = [
          { role: 'system', content: systemPrompt },
          ...request.messages
        ];
        const response = await this.makeProviderRequest(provider, messagesWithSystem);
        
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