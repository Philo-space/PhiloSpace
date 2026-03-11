import type { Request, Response, NextFunction } from 'express';
import crypto from 'crypto';
import { logger } from '../utils/logger';
const rateLimitStore = new Map<string, { count: number; resetTime: number }>();

// Basic rate limiting middleware
// Uses lazy per-entry eviction — no O(N) loop on every request
export function rateLimit(windowMs: number = 15 * 60 * 1000, max: number = 100) {
  return (req: Request, res: Response, next: NextFunction) => {
    const key = req.ip || 'unknown';
    const now = Date.now();

    // Lazily evict only the current entry if its window has expired
    const existing = rateLimitStore.get(key);
    let current: { count: number; resetTime: number };

    if (!existing || existing.resetTime < now) {
      // Window expired or new entry — start a fresh window
      current = { count: 1, resetTime: now + windowMs };
    } else {
      existing.count++;
      current = existing;
    }

    rateLimitStore.set(key, current);

    if (current.count > max) {
      if (current.count === max + 1) { // Only audit log the first time they cross the threshold
        logger.securityAudit('RATE_LIMIT_EXCEEDED', { ip: key, limit: max });
      }

      res.status(429).json({
        error: 'Too many requests',
        message: 'Rate limit exceeded. Please try again later.',
        retryAfter: Math.ceil((current.resetTime - now) / 1000)
      });
      return;
    }

    // Add rate limit headers
    res.set({
      'X-RateLimit-Limit': max.toString(),
      'X-RateLimit-Remaining': Math.max(0, max - current.count).toString(),
      'X-RateLimit-Reset': Math.ceil(current.resetTime / 1000).toString()
    });

    next();
  };
}

// Security headers middleware
export function securityHeaders(req: Request, res: Response, next: NextFunction) {
  // Generate a unique nonce per request for CSP
  const nonce = crypto.randomBytes(16).toString('base64');
  res.locals.nonce = nonce;

  // Security headers
  res.set({
    // Prevent XSS attacks
    'X-XSS-Protection': '1; mode=block',

    // Prevent clickjacking
    'X-Frame-Options': 'DENY',

    // Prevent MIME type sniffing
    'X-Content-Type-Options': 'nosniff',

    // Referrer policy
    'Referrer-Policy': 'strict-origin-when-cross-origin',

    // Content Security Policy for production
    'Content-Security-Policy': process.env.NODE_ENV === 'production'
      ? `default-src 'self'; script-src 'self' 'nonce-${nonce}'; style-src 'self' 'unsafe-inline' fonts.googleapis.com; font-src 'self' fonts.gstatic.com; img-src 'self' data: https:; connect-src 'self' https://api.openai.com https://api.anthropic.com https://api.together.xyz https://api.groq.com`
      : "default-src 'self' 'unsafe-inline' 'unsafe-eval' *; img-src 'self' data: https: blob:; connect-src 'self' https: wss: ws:",

    // Strict Transport Security (HTTPS only in production)
    ...(process.env.NODE_ENV === 'production' && req.secure ? {
      'Strict-Transport-Security': 'max-age=31536000; includeSubDomains'
    } : {})
  });

  next();
}

// CORS configuration
export function corsMiddleware(req: Request, res: Response, next: NextFunction) {
  const origin = req.headers.origin;
  const allowedOrigins = process.env.NODE_ENV === 'production'
    ? ['https://philospace.app', 'https://www.philospace.app'] // Add your domains
    : ['http://localhost:5000', 'http://localhost:3000', 'http://127.0.0.1:5000'];

  if (!origin || allowedOrigins.includes(origin)) {
    res.set({
      'Access-Control-Allow-Origin': origin || '*',
      'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization',
      'Access-Control-Allow-Credentials': 'true'
    });
  }

  if (req.method === 'OPTIONS') {
    res.status(200).end();
    return;
  }

  next();
}