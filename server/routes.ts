import type { Express } from "express";
import { createServer, type Server } from "http";
import { config, features } from './config';
import { logger } from './utils/logger';
import { rateLimit } from './middleware/security';
import { getHealthStatus } from './utils/health';
import { performanceMonitor } from './utils/performance';

export async function registerRoutes(app: Express): Promise<Server> {
  // Apply rate limiting to API routes
  app.use('/api', rateLimit(15 * 60 * 1000, 100)); // 100 requests per 15 minutes

  // Health check endpoint with enhanced information
  app.get("/api/health", async (req, res) => {
    const healthStatus = await getHealthStatus();
    const health = {
      ...healthStatus,
      timestamp: new Date().toISOString(),
      environment: config.NODE_ENV,
      version: process.env.npm_package_version || '1.0.0',
      uptime: process.uptime(),
      features: {
        database: features.database,
        ai: features.ai,
        fileStorage: features.fileStorage,
        sessions: features.sessions
      },
      memory: process.memoryUsage(),
      node: process.version
    };

    logger.debug('Health check requested', { ip: req.ip });
    res.json(health);
  });

  // Performance metrics endpoint (development only)
  if (config.NODE_ENV === 'development') {
    app.get('/api/metrics', (req, res) => {
      const since = req.query.since ? parseInt(req.query.since as string) : undefined;
      const summary = performanceMonitor.getSummary(since);
      res.json({
        summary,
        timestamp: new Date().toISOString()
      });
    });
  }

  // Privacy and security status endpoint
  app.get("/api/privacy", (req, res) => {
    res.json({
      dataStorage: "client-side-only",
      tracking: "none",
      cookies: "session-only",
      thirdParty: "ai-providers-only",
      retention: "user-controlled",
      encryption: "tls-in-transit",
      compliance: "privacy-by-design"
    });
  });

  // Configuration info endpoint (non-sensitive)
  app.get("/api/config", (req, res) => {
    res.json({
      features: {
        ai: features.ai,
        database: features.database,
        fileStorage: features.fileStorage
      },
      environment: config.NODE_ENV,
      version: process.env.npm_package_version || '1.0.0'
    });
  });

  // Error simulation endpoint for development
  if (config.NODE_ENV === 'development') {
    app.get('/api/test-error', (req, res) => {
      throw new Error('Test error for development');
    });
  }

  // AI Chat Proxy Endpoint - Routes client requests to appropriate AI providers
  app.post('/api/ai/chat', async (req, res) => {
    try {
      const { provider, apiKey, model, messages, maxTokens, customEndpoint } = req.body;

      if (!provider || !apiKey || !messages) {
        logger.warn('Missing required fields in AI chat request', {
          hasProvider: !!provider,
          hasApiKey: !!apiKey,
          hasMessages: !!messages
        });
        return res.status(400).json({
          error: 'Missing required fields',
          message: 'provider, apiKey, and messages are required'
        });
      }

      logger.info('Processing AI chat request', {
        provider,
        model,
        messageCount: messages.length,
        hasCustomEndpoint: !!customEndpoint
      });

      let response;

      // Route to appropriate AI provider
      if (provider === 'anthropic') {
        response = await callAnthropicAPI(apiKey, model, messages, maxTokens);
      } else if (provider === 'google') {
        response = await callGoogleAPI(apiKey, model, messages, maxTokens);
      } else {
        // OpenAI-compatible APIs (OpenAI, Grok, LLAMA, Custom)
        const baseUrl = customEndpoint || getDefaultEndpoint(provider);
        response = await callOpenAICompatibleAPI(apiKey, baseUrl, model, messages, maxTokens);
      }

      logger.info('AI chat request successful', { provider, responseLength: response?.response?.length || 0 });
      res.json(response);
    } catch (error: any) {
      const errorMessage = error.message || 'Unknown error occurred';
      logger.error('AI API call failed', {
        provider: req.body.provider,
        error: errorMessage,
        stack: error.stack
      });
      res.status(500).json({
        error: 'AI API call failed',
        message: errorMessage
      });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}

// Helper function to get default endpoint for provider
function getDefaultEndpoint(provider: string): string {
  const endpoints: Record<string, string> = {
    openai: 'https://api.openai.com/v1',
    grok: 'https://api.x.ai/v1',
    llama: 'https://api.together.xyz/v1',
  };
  return endpoints[provider] || 'https://api.openai.com/v1';
}

// OpenAI-compatible API call
async function callOpenAICompatibleAPI(
  apiKey: string,
  baseUrl: string,
  model: string,
  messages: any[],
  maxTokens: number
): Promise<{ response: string; usage?: any }> {
  const url = `${baseUrl}/chat/completions`;
  logger.info('Calling OpenAI-compatible API', { baseUrl, model, url: url.replace(apiKey, '***') });

  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${apiKey}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      model,
      messages,
      max_tokens: maxTokens || 4096,
      temperature: 0.7,
      top_p: 0.9
    })
  });

  if (!response.ok) {
    const errorText = await response.text();
    let errorMessage = `API error: ${response.status}`;
    try {
      const errorJson = JSON.parse(errorText);
      errorMessage = errorJson.error?.message || errorJson.message || errorText;
      logger.error('OpenAI-compatible API error', { status: response.status, error: errorJson });
    } catch {
      errorMessage = `${errorMessage} - ${errorText}`;
    }
    throw new Error(errorMessage);
  }

  const data = await response.json();
  const content = data.choices?.[0]?.message?.content;

  if (!content) {
    logger.warn('OpenAI-compatible API returned empty response', { data });
    throw new Error('No response content received from API');
  }

  return {
    response: content,
    usage: data.usage ? {
      inputTokens: data.usage.prompt_tokens || 0,
      outputTokens: data.usage.completion_tokens || 0,
      totalTokens: data.usage.total_tokens || 0
    } : undefined
  };
}

// Anthropic Claude API call
async function callAnthropicAPI(
  apiKey: string,
  model: string,
  messages: any[],
  maxTokens: number
): Promise<{ response: string; usage?: any }> {
  const systemMessage = messages.find(m => m.role === 'system');
  const otherMessages = messages.filter(m => m.role !== 'system');

  logger.info('Calling Anthropic API', { model, messageCount: otherMessages.length });

  const response = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'x-api-key': apiKey,
      'anthropic-version': '2023-06-01',
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      model: model || 'claude-3-5-sonnet-20241022',
      max_tokens: maxTokens || 4096,
      temperature: 0.7,
      system: systemMessage?.content || '',
      messages: otherMessages
    })
  });

  if (!response.ok) {
    const errorText = await response.text();
    let errorMessage = `Anthropic API error: ${response.status}`;
    try {
      const errorJson = JSON.parse(errorText);
      errorMessage = errorJson.error?.message || errorJson.message || errorText;
      logger.error('Anthropic API error', { status: response.status, error: errorJson });
    } catch {
      errorMessage = `${errorMessage} - ${errorText}`;
    }
    throw new Error(errorMessage);
  }

  const data = await response.json();
  const text = data.content?.[0]?.text;

  if (!text) {
    logger.warn('Anthropic API returned empty response', { data });
    throw new Error('No response content received from Anthropic API');
  }

  return {
    response: text,
    usage: data.usage ? {
      inputTokens: data.usage.input_tokens || 0,
      outputTokens: data.usage.output_tokens || 0,
      totalTokens: (data.usage.input_tokens || 0) + (data.usage.output_tokens || 0)
    } : undefined
  };
}

// Google Gemini API call
async function callGoogleAPI(
  apiKey: string,
  model: string,
  messages: any[],
  maxTokens: number
): Promise<{ response: string; usage?: any }> {
  const systemMessage = messages.find(m => m.role === 'system');
  const otherMessages = messages.filter(m => m.role !== 'system');

  // Build conversation history
  const contents = otherMessages.map(msg => ({
    role: msg.role === 'assistant' ? 'model' : 'user',
    parts: [{ text: msg.content }]
  }));

  // Prepare request body
  const requestBody: any = {
    contents,
    generationConfig: {
      temperature: 0.7,
      maxOutputTokens: maxTokens || 4096
    }
  };

  // Add system instruction if present (Google Gemini supports this)
  if (systemMessage && systemMessage.content) {
    requestBody.systemInstruction = {
      parts: [{ text: systemMessage.content }]
    };
  }

  // Use v1beta endpoint with proper model name
  // Model names should be like 'gemini-1.5-pro' or 'gemini-pro'
  const modelName = model || 'gemini-1.5-pro';
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${modelName}:generateContent?key=${apiKey}`;

  logger.info('Calling Google Gemini API', { model: modelName, url: url.replace(apiKey, '***') });

  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(requestBody)
  });

  if (!response.ok) {
    const errorText = await response.text();
    let errorMessage = `Google API error: ${response.status}`;
    try {
      const errorJson = JSON.parse(errorText);
      errorMessage = errorJson.error?.message || errorJson.message || errorText;
      logger.error('Google API error', { status: response.status, error: errorJson });
    } catch {
      errorMessage = `${errorMessage} - ${errorText}`;
    }
    throw new Error(errorMessage);
  }

  const data = await response.json();

  // Check for safety filters or blocked content
  if (data.candidates && data.candidates.length > 0) {
    const candidate = data.candidates[0];
    if (candidate.finishReason === 'SAFETY') {
      throw new Error('Response was blocked by safety filters. Please try rephrasing your message.');
    }
    if (candidate.finishReason === 'RECITATION') {
      throw new Error('Response was blocked due to recitation concerns. Please try a different question.');
    }
    if (candidate.finishReason === 'OTHER' || candidate.finishReason === 'MAX_TOKENS') {
      logger.warn('Google API finish reason', { finishReason: candidate.finishReason });
    }
  }

  const responseText = data.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!responseText) {
    logger.warn('Google API returned empty response', { data });
    throw new Error('No response received from Google API');
  }

  return {
    response: responseText,
    usage: data.usageMetadata ? {
      inputTokens: data.usageMetadata.promptTokenCount || 0,
      outputTokens: data.usageMetadata.candidatesTokenCount || 0,
      totalTokens: data.usageMetadata.totalTokenCount || 0
    } : undefined
  };
}
