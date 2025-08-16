import helmet from 'helmet';
import cors from 'cors';
import rateLimit from 'express-rate-limit';
import { body, query, param, validationResult } from 'express-validator';
import type { Request, Response, NextFunction, Express } from 'express';

// Content Security Policy configuration
const cspConfig = {
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: [
        "'self'",
        "'unsafe-inline'", // Required for Vite dev mode
        "'unsafe-eval'", // Required for Vite dev mode
        "https://fonts.googleapis.com",
        "https://together-api.com",
        "https://openrouter.ai",
        "blob:"
      ],
      styleSrc: [
        "'self'",
        "'unsafe-inline'", // Required for styled components
        "https://fonts.googleapis.com"
      ],
      fontSrc: [
        "'self'",
        "https://fonts.gstatic.com",
        "data:"
      ],
      imgSrc: [
        "'self'",
        "data:",
        "blob:",
        "https:"
      ],
      connectSrc: [
        "'self'",
        "https://together-api.com",
        "https://openrouter.ai",
        process.env.NODE_ENV === 'development' ? 'ws://localhost:*' : '',
        process.env.NODE_ENV === 'development' ? 'http://localhost:*' : ''
      ].filter(Boolean),
      mediaSrc: ["'self'", "data:", "blob:"],
      objectSrc: ["'none'"],
      childSrc: ["'self'", "blob:"],
      workerSrc: ["'self'", "blob:"],
      frameSrc: ["'none'"],
      formAction: ["'self'"],
      upgradeInsecureRequests: process.env.NODE_ENV === 'production' ? [] : null
    }
  }
};

// Rate limiting configurations
export const generalRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // Limit each IP to 100 requests per windowMs
  message: {
    error: 'Too many requests from this IP, please try again later.'
  },
  standardHeaders: true,
  legacyHeaders: false,
  // Skip rate limiting for health checks
  skip: (req) => req.path === '/api/health'
});

export const apiRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 50, // Limit API calls more strictly
  message: {
    error: 'Too many API requests from this IP, please try again later.'
  },
  standardHeaders: true,
  legacyHeaders: false
});

export const strictRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 10, // Very strict for sensitive operations
  message: {
    error: 'Rate limit exceeded. Please try again later.'
  },
  standardHeaders: true,
  legacyHeaders: false
});

// CORS configuration
const corsOptions = {
  origin: function (origin: string | undefined, callback: (err: Error | null, allow?: boolean) => void) {
    // Allow requests with no origin (like mobile apps or curl requests)
    if (!origin) return callback(null, true);
    
    // In development, allow all localhost origins
    if (process.env.NODE_ENV === 'development') {
      return callback(null, true);
    }
    
    const allowedOrigins = [
      'http://localhost:5000',
      'http://localhost:3000',
      'http://127.0.0.1:5000',
      'http://127.0.0.1:3000'
    ];

    // In production, add your domain
    if (process.env.NODE_ENV === 'production') {
      allowedOrigins.push(
        'https://your-domain.com',
        'https://*.replit.app',
        'https://*.repl.co'
      );
    }

    if (allowedOrigins.some(allowed => 
      allowed.includes('*') ? 
        new RegExp(allowed.replace('*', '.*')).test(origin) : 
        allowed === origin
    )) {
      return callback(null, true);
    }
    
    callback(new Error('Not allowed by CORS'));
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'x-csrf-token'],
  maxAge: 86400 // 24 hours
};

// Request validation middleware
export const validateRequest = (req: Request, res: Response, next: NextFunction) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      error: 'Validation failed',
      details: errors.array().map(err => ({
        field: err.type === 'field' ? err.path : 'unknown',
        message: err.msg
      }))
    });
  }
  next();
};

// Input sanitization validators
export const sanitizeAndValidate = {
  // Basic string validation with length limits
  safeString: (field: string, maxLength: number = 1000) => 
    body(field)
      .trim()
      .escape()
      .isLength({ max: maxLength })
      .withMessage(`${field} must be less than ${maxLength} characters`),

  // Safe HTML content (for journal entries)
  safeHtmlContent: (field: string) =>
    body(field)
      .trim()
      .isLength({ max: 50000 })
      .withMessage(`${field} content too long`),

  // UUID validation
  uuid: (field: string) =>
    param(field)
      .isUUID()
      .withMessage(`${field} must be a valid UUID`),

  // Query parameters
  optionalString: (field: string, maxLength: number = 100) =>
    query(field)
      .optional()
      .trim()
      .escape()
      .isLength({ max: maxLength })
      .withMessage(`${field} must be less than ${maxLength} characters`)
};

// Security headers middleware
export const securityHeaders = (req: Request, res: Response, next: NextFunction) => {
  // Remove server signature
  res.removeHeader('X-Powered-By');
  
  // Add security headers
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('X-XSS-Protection', '1; mode=block');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  
  // HSTS header for production
  if (process.env.NODE_ENV === 'production') {
    res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains; preload');
  }
  
  // Permissions Policy
  res.setHeader('Permissions-Policy', 
    'camera=(), microphone=(), geolocation=(), payment=(), usb=()');
    
  next();
};

// Setup all security middleware
export function setupSecurity(app: Express) {
  // Trust proxy for rate limiting (important for Replit)
  app.set('trust proxy', 1);
  
  // Security headers first
  app.use(securityHeaders);
  
  // Helmet for additional security
  app.use(helmet(cspConfig));
  
  // CORS
  app.use(cors(corsOptions));
  
  // General rate limiting
  app.use(generalRateLimit);
  
  // API-specific rate limiting
  app.use('/api/', apiRateLimit);
}

// Error handling for security middleware
export const securityErrorHandler = (err: any, req: Request, res: Response, next: NextFunction) => {
  // Log security errors but don't expose details
  console.error('Security error:', {
    url: req.url,
    method: req.method,
    ip: req.ip,
    userAgent: req.get('User-Agent'),
    error: err.message
  });

  if (err.message.includes('CORS')) {
    return res.status(403).json({ error: 'CORS policy violation' });
  }
  
  if (err.message.includes('Rate limit')) {
    return res.status(429).json({ error: 'Rate limit exceeded' });
  }
  
  // Generic security error
  res.status(400).json({ error: 'Security policy violation' });
};