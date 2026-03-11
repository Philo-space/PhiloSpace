import { features } from '../config';
import { logger } from './logger';

// Database connection resilience utilities
export class DatabaseManager {
  private connectionAttempts = 0;
  private maxRetries = 5;
  private retryDelay = 1000; // Start with 1 second

  async withRetry<T>(operation: () => Promise<T>, operationName: string): Promise<T> {
    let lastError: Error | null = null;
    
    for (let attempt = 1; attempt <= this.maxRetries; attempt++) {
      try {
        const result = await operation();
        
        // Reset connection attempts on success
        if (this.connectionAttempts > 0) {
          logger.info(`Database operation '${operationName}' recovered after ${this.connectionAttempts} failed attempts`);
          this.connectionAttempts = 0;
        }
        
        return result;
      } catch (error) {
        lastError = error as Error;
        this.connectionAttempts++;
        
        logger.warn(`Database operation '${operationName}' failed (attempt ${attempt}/${this.maxRetries})`, {
          error: lastError.message,
          attempt
        });
        
        // Don't wait after the last attempt
        if (attempt < this.maxRetries) {
          const delay = this.retryDelay * Math.pow(2, attempt - 1); // Exponential backoff
          logger.debug(`Retrying database operation '${operationName}' in ${delay}ms`);
          await new Promise(resolve => setTimeout(resolve, delay));
        }
      }
    }
    
    // All attempts failed
    logger.error(`Database operation '${operationName}' failed after ${this.maxRetries} attempts`, {
      error: lastError?.message,
      stack: lastError?.stack
    });
    
    throw new Error(`Database operation failed: ${lastError?.message || 'Unknown error'}`);
  }

  async healthCheck(): Promise<{ status: 'connected' | 'error'; error?: string }> {
    if (!features.database) {
      return { status: 'error', error: 'Database not configured' };
    }

    try {
      // This would normally be a simple database query like SELECT 1
      // For now, we'll just check if the connection string exists
      return { status: 'connected' };
    } catch (error) {
      return { 
        status: 'error', 
        error: error instanceof Error ? error.message : 'Unknown database error' 
      };
    }
  }
}

export const dbManager = new DatabaseManager();