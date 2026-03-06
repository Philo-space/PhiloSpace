import type { Express } from "express";
import { createServer, type Server } from "http";
import { config, features } from './config';
import { logger } from './utils/logger';
import { rateLimit } from './middleware/security';
import { getHealthStatus } from './utils/health';
import { performanceMonitor } from './utils/performance';

// --- Security helpers ---

// SSRF protection: block requests to private/internal addresses
const PRIVATE_IP_PATTERNS = [
  /^localhost$/i,
  /^127\./,
  /^10\./,
  /^172\.(1[6-9]|2[0-9]|3[0-1])\./,
  /^192\.168\./,
  /^169\.254\./,   // link-local (AWS metadata)
  /^::1$/,         // IPv6 loopback
  /^fc00:/i,       // IPv6 private
  /^fd/i,          // IPv6 unique local
  /^0\.0\.0\.0$/,
];

function isAllowedEndpoint(url: string): boolean {
  try {
    const parsed = new URL(url);
    if (parsed.protocol !== 'https:') return false;  // HTTPS only
    const host = parsed.hostname;
    return !PRIVATE_IP_PATTERNS.some(pattern => pattern.test(host));
  } catch {
    return false;  // Invalid URL
  }
}

// Validate and sanitize messages array from client
// Allowed roles: 'system' (persona/context), 'user', 'assistant'
function validateMessages(messages: any[]): { valid: boolean; error?: string; sanitized?: any[]; systemMessage?: { role: string; content: string } } {
  if (!Array.isArray(messages)) return { valid: false, error: 'messages must be an array' };
  if (messages.length === 0) return { valid: false, error: 'messages array is empty' };
  if (messages.length > 51) return { valid: false, error: 'messages array exceeds maximum length' };

  const sanitized = [];
  let systemMessage: { role: string; content: string } | undefined;
  let totalChars = 0;
  const ALLOWED_ROLES = new Set(['user', 'assistant', 'system']);

  for (const msg of messages) {
    if (!msg || typeof msg !== 'object') return { valid: false, error: 'invalid message format' };
    if (!ALLOWED_ROLES.has(msg.role)) {
      // Silently drop any unrecognised roles to prevent injection
      continue;
    }
    if (typeof msg.content !== 'string') return { valid: false, error: 'message content must be a string' };

    if (msg.role === 'system') {
      // Only one system message is allowed; cap it at 16 000 chars
      if (!systemMessage) {
        const content = msg.content.slice(0, 16000);
        systemMessage = { role: 'system', content };
        totalChars += content.length;
      }
      continue; // keep system message separate; don't push into conversation array
    }

    if (msg.content.length > 8000) return { valid: false, error: 'message content exceeds 8000 character limit' };
    totalChars += msg.content.length;
    if (totalChars > 100000) return { valid: false, error: 'total message content exceeds limit' };
    sanitized.push({ role: msg.role, content: msg.content });
  }

  if (sanitized.length === 0) return { valid: false, error: 'no valid user/assistant messages found' };
  return { valid: true, sanitized, systemMessage };
}

export async function registerRoutes(app: Express): Promise<Server> {
  // Apply rate limiting to API routes
  app.use('/api', rateLimit(15 * 60 * 1000, 100)); // 100 requests per 15 minutes

  // Health check endpoint — public response is intentionally minimal
  app.get("/api/health", async (req, res) => {
    const healthStatus = await getHealthStatus();

    // Public response: no internal details exposed
    const publicHealth = {
      status: healthStatus.status,
      timestamp: new Date().toISOString(),
      uptime: Math.round(process.uptime()),
    };

    logger.debug('Health check requested', { ip: req.ip });
    res.json(publicHealth);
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

      // --- Validate required fields ---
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

      // --- SSRF Protection: validate customEndpoint ---
      if (customEndpoint) {
        if (!isAllowedEndpoint(customEndpoint)) {
          logger.warn('Blocked SSRF attempt via customEndpoint', { customEndpoint, ip: req.ip });
          logger.securityAudit('SSRF_BLOCKED', { customEndpoint, ip: req.ip });
          return res.status(400).json({
            error: 'Invalid endpoint',
            message: 'Custom endpoint must be a valid HTTPS URL pointing to a public host'
          });
        }
      }

      // --- Validate and sanitize messages array ---
      const messageValidation = validateMessages(messages);
      if (!messageValidation.valid) {
        logger.warn('Invalid messages array in AI chat request', { error: messageValidation.error, ip: req.ip });
        logger.securityAudit('PAYLOAD_ABUSE', { error: messageValidation.error, ip: req.ip });
        return res.status(400).json({
          error: 'Invalid messages',
          message: messageValidation.error
        });
      }
      const sanitizedMessages = messageValidation.sanitized!;
      const systemMessage = messageValidation.systemMessage; // Preserved philosopher persona

      logger.info('Processing AI chat request', {
        provider,
        model,
        messageCount: sanitizedMessages.length,
        hasSystemPrompt: !!systemMessage,
        hasCustomEndpoint: !!customEndpoint
      });

      let response;

      // Route to appropriate AI provider, passing the system message explicitly
      if (provider === 'anthropic') {
        response = await callAnthropicAPI(apiKey, model, sanitizedMessages, maxTokens, systemMessage);
      } else if (provider === 'google') {
        response = await callGoogleAPI(apiKey, model, sanitizedMessages, maxTokens, systemMessage);
      } else {
        // OpenAI-compatible APIs (OpenAI, Grok, Custom)
        const baseUrl = customEndpoint || getDefaultEndpoint(provider);
        response = await callOpenAICompatibleAPI(apiKey, baseUrl, model, sanitizedMessages, maxTokens, systemMessage);
      }

      logger.info('AI chat request successful', { provider, responseLength: response?.response?.length || 0 });
      res.json(response);
    } catch (error: any) {
      // Log the real error server-side, return a normalized message to the client
      logger.error('AI API call failed', {
        provider: req.body.provider,
        error: error.message || 'Unknown error',
        stack: error.stack
      });

      // Determine user-friendly message from error type without leaking internals
      let clientMessage = 'The AI request failed. Please try again.';
      if (error.message?.includes('401') || error.message?.toLowerCase().includes('auth')) {
        clientMessage = 'Authentication failed. Please check your API key in Settings.';
      } else if (error.message?.includes('429') || error.message?.toLowerCase().includes('rate limit')) {
        clientMessage = 'Rate limit reached. Please wait a moment and try again.';
      } else if (error.message?.toLowerCase().includes('safety') || error.message?.toLowerCase().includes('blocked')) {
        clientMessage = 'The response was blocked by safety filters. Please try rephrasing your message.';
      }

      res.status(500).json({
        error: 'AI request failed',
        message: clientMessage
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
  maxTokens: number,
  systemMessage?: { role: string; content: string }
): Promise<{ response: string; usage?: any }> {
  const url = `${baseUrl}/chat/completions`;
  logger.info('Calling OpenAI-compatible API', { baseUrl, model, hasSystem: !!systemMessage });

  // Prepend system message to messages array for OpenAI-compatible APIs
  const fullMessages = systemMessage
    ? [{ role: 'system', content: systemMessage.content }, ...messages]
    : messages;

  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${apiKey}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      model,
      messages: fullMessages,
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
  maxTokens: number,
  systemMessage?: { role: string; content: string }
): Promise<{ response: string; usage?: any }> {
  logger.info('Calling Anthropic API', { model, messageCount: messages.length, hasSystem: !!systemMessage });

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
      messages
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
  maxTokens: number,
  systemMessage?: { role: string; content: string }
): Promise<{ response: string; usage?: any }> {
  // Build conversation history (only user/assistant messages)
  const contents = messages.map(msg => ({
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

  // Add system instruction from the explicit systemMessage param
  if (systemMessage?.content) {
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
