/**
 * Cloudflare Worker entry point for Philo Space.
 *
 * This Worker sits in front of the static assets served by Workers Assets.
 * - POST /api/ai/chat  →  handled here (AI proxy)
 * - Everything else    →  delegated to static assets (the built React SPA)
 *
 * Deployed via: wrangler deploy
 */

// Minimal Cloudflare Worker type stubs (avoids requiring @cloudflare/workers-types)
declare global {
    interface Fetcher { fetch(request: Request): Promise<Response>; }
    interface ExportedHandler<E> { fetch(request: Request, env: E, ctx?: unknown): Promise<Response>; }
}

// ── Security helpers ──────────────────────────────────────────────────────────

const PRIVATE_IP_PATTERNS: RegExp[] = [
    /^localhost$/i,
    /^127\./,
    /^10\./,
    /^172\.(1[6-9]|2[0-9]|3[0-1])\./,
    /^192\.168\./,
    /^169\.254\./, // link-local (AWS metadata, etc.)
    /^::1$/, // IPv6 loopback
    /^fc00:/i, // IPv6 private
    /^fd/i, // IPv6 unique local
    /^0\.0\.0\.0$/,
];

function isAllowedEndpoint(url: string): boolean {
    try {
        const parsed = new URL(url);
        if (parsed.protocol !== 'https:') return false; // HTTPS only
        const host = parsed.hostname;
        return !PRIVATE_IP_PATTERNS.some((p) => p.test(host));
    } catch {
        return false;
    }
}

// ── Message validation ────────────────────────────────────────────────────────

interface Message { role: string; content: string; }
interface SystemMessage { role: string; content: string; }
interface ValidationResult {
    valid: boolean;
    error?: string;
    sanitized?: Message[];
    systemMessage?: SystemMessage;
}

function validateMessages(messages: unknown[]): ValidationResult {
    if (!Array.isArray(messages)) return { valid: false, error: 'messages must be an array' };
    if (messages.length === 0) return { valid: false, error: 'messages array is empty' };
    if (messages.length > 51) return { valid: false, error: 'messages array exceeds maximum length' };

    const sanitized: Message[] = [];
    let systemMessage: SystemMessage | undefined;
    let totalChars = 0;
    const ALLOWED_ROLES = new Set(['user', 'assistant', 'system']);

    for (const msg of messages) {
        if (!msg || typeof msg !== 'object') return { valid: false, error: 'invalid message format' };
        const m = msg as Record<string, unknown>;
        if (!ALLOWED_ROLES.has(m.role as string)) continue; // silently drop unknown roles
        if (typeof m.content !== 'string') return { valid: false, error: 'message content must be a string' };

        if (m.role === 'system') {
            if (!systemMessage) {
                const content = m.content.slice(0, 16_000);
                systemMessage = { role: 'system', content };
                totalChars += content.length;
            }
            continue; // keep system message separate
        }

        if (m.content.length > 8_000) return { valid: false, error: 'message content exceeds 8000 character limit' };
        totalChars += m.content.length;
        if (totalChars > 100_000) return { valid: false, error: 'total message content exceeds limit' };
        sanitized.push({ role: m.role as string, content: m.content });
    }

    if (sanitized.length === 0) return { valid: false, error: 'no valid user/assistant messages found' };
    return { valid: true, sanitized, systemMessage };
}

// ── AI Provider helpers ───────────────────────────────────────────────────────

function getDefaultEndpoint(provider: string): string {
    const endpoints: Record<string, string> = {
        openai: 'https://api.openai.com/v1',
        grok: 'https://api.x.ai/v1',
        llama: 'https://api.together.xyz/v1',
    };
    return endpoints[provider] ?? 'https://api.openai.com/v1';
}

interface AIResult { response: string; usage?: { inputTokens: number; outputTokens: number; totalTokens: number } }

async function callOpenAICompatible(
    apiKey: string, baseUrl: string, model: string,
    messages: Message[], maxTokens: number, systemMessage?: SystemMessage
): Promise<AIResult> {
    const fullMessages = systemMessage
        ? [{ role: 'system', content: systemMessage.content }, ...messages]
        : messages;

    const res = await fetch(`${baseUrl}/chat/completions`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ model, messages: fullMessages, max_tokens: maxTokens || 4096, temperature: 0.7, top_p: 0.9 }),
    });

    if (!res.ok) {
        const text = await res.text();
        let msg = `API error: ${res.status}`;
        try { const j = JSON.parse(text); msg = j.error?.message || j.message || text; } catch { msg += ` - ${text}`; }
        throw new Error(msg);
    }

    const data = await res.json() as any;
    const content = data.choices?.[0]?.message?.content;
    if (!content) throw new Error('No response content received from API');

    return {
        response: content,
        usage: data.usage ? { inputTokens: data.usage.prompt_tokens || 0, outputTokens: data.usage.completion_tokens || 0, totalTokens: data.usage.total_tokens || 0 } : undefined,
    };
}

async function callAnthropic(
    apiKey: string, model: string, messages: Message[], maxTokens: number, systemMessage?: SystemMessage
): Promise<AIResult> {
    const res = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: { 'x-api-key': apiKey, 'anthropic-version': '2023-06-01', 'Content-Type': 'application/json' },
        body: JSON.stringify({
            model: model || 'claude-3-5-sonnet-20241022',
            max_tokens: maxTokens || 4096,
            temperature: 0.7,
            system: systemMessage?.content || '',
            messages,
        }),
    });

    if (!res.ok) {
        const text = await res.text();
        let msg = `Anthropic API error: ${res.status}`;
        try { const j = JSON.parse(text); msg = j.error?.message || j.message || text; } catch { msg += ` - ${text}`; }
        throw new Error(msg);
    }

    const data = await res.json() as any;
    const text = data.content?.[0]?.text;
    if (!text) throw new Error('No response content received from Anthropic API');

    return {
        response: text,
        usage: data.usage ? { inputTokens: data.usage.input_tokens || 0, outputTokens: data.usage.output_tokens || 0, totalTokens: (data.usage.input_tokens || 0) + (data.usage.output_tokens || 0) } : undefined,
    };
}

async function callGoogle(
    apiKey: string, model: string, messages: Message[], maxTokens: number, systemMessage?: SystemMessage
): Promise<AIResult> {
    const contents = messages.map((m) => ({
        role: m.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: m.content }],
    }));

    const requestBody: any = {
        contents,
        generationConfig: { temperature: 0.7, maxOutputTokens: maxTokens || 4096 },
    };
    if (systemMessage?.content) {
        requestBody.systemInstruction = { parts: [{ text: systemMessage.content }] };
    }

    const modelName = model || 'gemini-1.5-pro';
    const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${modelName}:generateContent?key=${apiKey}`,
        { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(requestBody) }
    );

    if (!res.ok) {
        const text = await res.text();
        let msg = `Google API error: ${res.status}`;
        try { const j = JSON.parse(text); msg = j.error?.message || j.message || text; } catch { msg += ` - ${text}`; }
        throw new Error(msg);
    }

    const data = await res.json() as any;
    const candidate = data.candidates?.[0];
    if (candidate?.finishReason === 'SAFETY') throw new Error('Response was blocked by safety filters. Please try rephrasing your message.');
    if (candidate?.finishReason === 'RECITATION') throw new Error('Response was blocked due to recitation concerns. Please try a different question.');

    const responseText = candidate?.content?.parts?.[0]?.text;
    if (!responseText) throw new Error('No response received from Google API');

    return {
        response: responseText,
        usage: data.usageMetadata ? {
            inputTokens: data.usageMetadata.promptTokenCount || 0,
            outputTokens: data.usageMetadata.candidatesTokenCount || 0,
            totalTokens: data.usageMetadata.totalTokenCount || 0,
        } : undefined,
    };
}

// ── CORS helpers ─────────────────────────────────────────────────────────────

// Allowlist of origins that may call this Worker from a browser.
// Capacitor native apps bypass CORS entirely, so this only affects web origins.
const ALLOWED_ORIGINS: readonly string[] = [
    'https://philospace.app',
    'https://www.philospace.app',
];

function getCorsOrigin(request: Request): string {
    const origin = request.headers.get('Origin') ?? '';
    // Return the exact origin if it is allowed; otherwise deny (no header → browser blocks).
    return ALLOWED_ORIGINS.includes(origin) ? origin : '';
}

// ── JSON response helpers ─────────────────────────────────────────────────────

function jsonResponse(body: unknown, status = 200, request?: Request): Response {
    const corsOrigin = request ? getCorsOrigin(request) : '';
    const headers: Record<string, string> = { 'Content-Type': 'application/json' };
    if (corsOrigin) headers['Access-Control-Allow-Origin'] = corsOrigin;
    return new Response(JSON.stringify(body), { status, headers });
}

function errorResponse(message: string, status = 500, request?: Request): Response {
    return jsonResponse({ error: 'AI request failed', message }, status, request);
}

// ── AI Chat handler ───────────────────────────────────────────────────────────

async function handleAIChat(request: Request): Promise<Response> {
    // Handle CORS preflight
    if (request.method === 'OPTIONS') {
        const corsOrigin = getCorsOrigin(request);
        const headers: Record<string, string> = {
            'Access-Control-Allow-Methods': 'POST, OPTIONS',
            'Access-Control-Allow-Headers': 'Content-Type',
            'Access-Control-Max-Age': '86400',
        };
        if (corsOrigin) headers['Access-Control-Allow-Origin'] = corsOrigin;
        return new Response(null, { headers });
    }

    if (request.method !== 'POST') {
        return jsonResponse({ error: 'Method not allowed' }, 405, request);
    }

    let body: any;
    try {
        body = await request.json();
    } catch {
        return jsonResponse({ error: 'Invalid JSON body' }, 400);
    }

    const { provider, apiKey, model, messages, maxTokens, customEndpoint } = body;

    // Validate required fields
    if (!provider || !apiKey || !messages) {
        return jsonResponse({ error: 'Missing required fields', message: 'provider, apiKey, and messages are required' }, 400, request);
    }

    // SSRF protection
    if (customEndpoint && !isAllowedEndpoint(customEndpoint)) {
        return jsonResponse({ error: 'Invalid endpoint', message: 'Custom endpoint must be a valid HTTPS URL pointing to a public host' }, 400, request);
    }

    // Validate & sanitize messages
    const validation = validateMessages(messages);
    if (!validation.valid) {
        return jsonResponse({ error: 'Invalid messages', message: validation.error }, 400, request);
    }

    const sanitizedMessages = validation.sanitized!;
    const systemMessage = validation.systemMessage;

    try {
        let result: AIResult;

        if (provider === 'anthropic') {
            result = await callAnthropic(apiKey, model, sanitizedMessages, maxTokens, systemMessage);
        } else if (provider === 'google') {
            result = await callGoogle(apiKey, model, sanitizedMessages, maxTokens, systemMessage);
        } else {
            const baseUrl = customEndpoint || getDefaultEndpoint(provider);
            result = await callOpenAICompatible(apiKey, baseUrl, model, sanitizedMessages, maxTokens, systemMessage);
        }

        return jsonResponse(result, 200, request);
    } catch (err: any) {
        const msg: string = err?.message ?? 'Unknown error';
        let clientMessage = 'The AI request failed. Please try again.';
        if (msg.includes('401') || msg.toLowerCase().includes('auth')) {
            clientMessage = 'Authentication failed. Please check your API key in Settings.';
        } else if (msg.includes('429') || msg.toLowerCase().includes('rate limit')) {
            clientMessage = 'Rate limit reached. Please wait a moment and try again.';
        } else if (msg.toLowerCase().includes('safety') || msg.toLowerCase().includes('blocked')) {
            clientMessage = 'The response was blocked by safety filters. Please try rephrasing your message.';
        } else {
            // surface the real error so the client can display something useful
            clientMessage = msg;
        }
        return errorResponse(clientMessage, 500, request);
    }
}

// ── Worker export ─────────────────────────────────────────────────────────────

export interface Env {
    ASSETS: Fetcher; // Bound automatically by Workers Assets
}

export default {
    async fetch(request: Request, env: Env): Promise<Response> {
        const url = new URL(request.url);

        // Route /api/ai/chat to our handler
        if (url.pathname === '/api/ai/chat') {
            return handleAIChat(request);
        }

        // Everything else: serve the static SPA assets
        return env.ASSETS.fetch(request);
    },
} satisfies ExportedHandler<Env>;
