// @ts-nocheck
// Cloudflare Pages Function for AI Chat Proxy
// This replaces the Express server routes.ts /api/ai/chat endpoint for static deployments

// Helper function to get default endpoint for provider
function getDefaultEndpoint(provider) {
    const endpoints = {
        openai: 'https://api.openai.com/v1',
        grok: 'https://api.x.ai/v1',
        llama: 'https://api.together.xyz/v1',
    };
    return endpoints[provider] || 'https://api.openai.com/v1';
}

// SSRF protection: block requests to private/internal addresses
const PRIVATE_IP_PATTERNS = [
    /^localhost$/i,
    /^127\./,
    /^10\./,
    /^172\.(1[6-9]|2[0-9]|3[0-1])\./,
    /^192\.168\./,
    /^169\.254\./,   // link-local
    /^::1$/,         // IPv6 loopback
    /^fc00:/i,       // IPv6 private
    /^fd/i,          // IPv6 unique local
    /^0\.0\.0\.0$/,
];

function isAllowedEndpoint(url) {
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
function validateMessages(messages) {
    if (!Array.isArray(messages)) return { valid: false, error: 'messages must be an array' };
    if (messages.length === 0) return { valid: false, error: 'messages array is empty' };
    if (messages.length > 51) return { valid: false, error: 'messages array exceeds maximum length' };

    const sanitized = [];
    let systemMessage = undefined;
    let totalChars = 0;
    const ALLOWED_ROLES = new Set(['user', 'assistant', 'system']);

    for (const msg of messages) {
        if (!msg || typeof msg !== 'object') return { valid: false, error: 'invalid message format' };
        if (!ALLOWED_ROLES.has(msg.role)) continue;
        if (typeof msg.content !== 'string') return { valid: false, error: 'message content must be a string' };

        if (msg.role === 'system') {
            if (!systemMessage) {
                const content = msg.content.slice(0, 16000);
                systemMessage = { role: 'system', content };
                totalChars += content.length;
            }
            continue;
        }

        if (msg.content.length > 8000) return { valid: false, error: 'message content exceeds 8000 character limit' };
        totalChars += msg.content.length;
        if (totalChars > 100000) return { valid: false, error: 'total message content exceeds limit' };
        sanitized.push({ role: msg.role, content: msg.content });
    }

    if (sanitized.length === 0) return { valid: false, error: 'no valid user/assistant messages found' };
    return { valid: true, sanitized, systemMessage };
}

// OpenAI-compatible API call
async function callOpenAICompatibleAPI(apiKey, baseUrl, model, messages, maxTokens, systemMessage) {
    const url = `${baseUrl}/chat/completions`;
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
        } catch {
            errorMessage = `${errorMessage} - ${errorText}`;
        }
        throw new Error(errorMessage);
    }

    const data = await response.json();
    const content = data.choices?.[0]?.message?.content;

    if (!content) throw new Error('No response content received from API');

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
async function callAnthropicAPI(apiKey, model, messages, maxTokens, systemMessage) {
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
        } catch {
            errorMessage = `${errorMessage} - ${errorText}`;
        }
        throw new Error(errorMessage);
    }

    const data = await response.json();
    const text = data.content?.[0]?.text;

    if (!text) throw new Error('No response content received from Anthropic API');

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
async function callGoogleAPI(apiKey, model, messages, maxTokens, systemMessage) {
    const contents = messages.map(msg => ({
        role: msg.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: msg.content }]
    }));

    const requestBody = {
        contents,
        generationConfig: {
            temperature: 0.7,
            maxOutputTokens: maxTokens || 4096
        }
    };

    if (systemMessage?.content) {
        requestBody.systemInstruction = {
            parts: [{ text: systemMessage.content }]
        };
    }

    const modelName = model || 'gemini-1.5-pro';
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${modelName}:generateContent?key=${apiKey}`;

    const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(requestBody)
    });

    if (!response.ok) {
        const errorText = await response.text();
        let errorMessage = `Google API error: ${response.status}`;
        try {
            const errorJson = JSON.parse(errorText);
            errorMessage = errorJson.error?.message || errorJson.message || errorText;
        } catch {
            errorMessage = `${errorMessage} - ${errorText}`;
        }
        throw new Error(errorMessage);
    }

    const data = await response.json();

    if (data.candidates && data.candidates.length > 0) {
        const candidate = data.candidates[0];
        if (candidate.finishReason === 'SAFETY') throw new Error('Response was blocked by safety filters. Please try rephrasing your message.');
        if (candidate.finishReason === 'RECITATION') throw new Error('Response was blocked due to recitation concerns. Please try a different question.');
    }

    const responseText = data.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!responseText) throw new Error('No response received from Google API');

    return {
        response: responseText,
        usage: data.usageMetadata ? {
            inputTokens: data.usageMetadata.promptTokenCount || 0,
            outputTokens: data.usageMetadata.candidatesTokenCount || 0,
            totalTokens: data.usageMetadata.totalTokenCount || 0
        } : undefined
    };
}

// Main Request Handler
export async function onRequestPost({ request }) {
    try {
        const body = await request.json();
        const { provider, apiKey, model, messages, maxTokens, customEndpoint } = body;

        // Validate required fields
        if (!provider || !apiKey || !messages) {
            return new Response(JSON.stringify({
                error: 'Missing required fields',
                message: 'provider, apiKey, and messages are required'
            }), {
                status: 400,
                headers: { 'Content-Type': 'application/json' }
            });
        }

        // SSRF Protection
        if (customEndpoint && !isAllowedEndpoint(customEndpoint)) {
            return new Response(JSON.stringify({
                error: 'Invalid endpoint',
                message: 'Custom endpoint must be a valid HTTPS URL pointing to a public host'
            }), {
                status: 400,
                headers: { 'Content-Type': 'application/json' }
            });
        }

        // Validate and sanitize messages
        const messageValidation = validateMessages(messages);
        if (!messageValidation.valid) {
            return new Response(JSON.stringify({
                error: 'Invalid messages',
                message: messageValidation.error
            }), {
                status: 400,
                headers: { 'Content-Type': 'application/json' }
            });
        }

        const sanitizedMessages = messageValidation.sanitized;
        const systemMessage = messageValidation.systemMessage;

        let responseData;

        // Route to appropriate AI provider
        if (provider === 'anthropic') {
            responseData = await callAnthropicAPI(apiKey, model, sanitizedMessages, maxTokens, systemMessage);
        } else if (provider === 'google') {
            responseData = await callGoogleAPI(apiKey, model, sanitizedMessages, maxTokens, systemMessage);
        } else {
            const baseUrl = customEndpoint || getDefaultEndpoint(provider);
            responseData = await callOpenAICompatibleAPI(apiKey, baseUrl, model, sanitizedMessages, maxTokens, systemMessage);
        }

        return new Response(JSON.stringify(responseData), {
            headers: { 'Content-Type': 'application/json' }
        });

    } catch (error: any) {
        const errorMessage = error.message || 'Unknown error';
        let clientMessage = 'The AI request failed. Please try again.';

        if (errorMessage.includes('401') || errorMessage.toLowerCase().includes('auth')) {
            clientMessage = 'Authentication failed. Please check your API key in Settings.';
        } else if (errorMessage.includes('429') || errorMessage.toLowerCase().includes('rate limit')) {
            clientMessage = 'Rate limit reached. Please wait a moment and try again.';
        } else if (errorMessage.toLowerCase().includes('safety') || errorMessage.toLowerCase().includes('blocked')) {
            clientMessage = 'The response was blocked by safety filters. Please try rephrasing your message.';
        } else {
            clientMessage = `AI Request Failed: ${errorMessage}`; // Expose error safely in dev/small tools
        }

        return new Response(JSON.stringify({
            error: 'AI request failed',
            message: clientMessage
        }), {
            status: 500,
            headers: { 'Content-Type': 'application/json' }
        });
    }
}
