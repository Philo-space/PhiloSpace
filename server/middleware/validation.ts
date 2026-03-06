import type { Request, Response, NextFunction } from 'express';
import { z } from 'zod';

// Request sanitization removed for Phase 3 fix (using Zod and UI escaping instead)

// Validation middleware factory
export function validateRequest(schema: z.ZodSchema) {
  return (req: Request, res: Response, next: NextFunction) => {
    try {
      req.body = schema.parse(req.body);
      next();
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({
          error: 'Validation failed',
          details: error.errors.map(err => ({
            path: err.path.join('.'),
            message: err.message
          }))
        });
      } else {
        res.status(400).json({
          error: 'Invalid request format'
        });
      }
    }
  };
}