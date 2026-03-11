import { config } from '../config';

export enum LogLevel {
  ERROR = 0,
  WARN = 1,
  INFO = 2,
  DEBUG = 3
}

class Logger {
  private level: LogLevel;

  constructor() {
    this.level = config.NODE_ENV === 'development' ? LogLevel.DEBUG : LogLevel.INFO;
  }

  private formatMessage(level: string, message: string, meta?: any): string {
    const timestamp = new Date().toISOString();
    const metaStr = meta ? ` ${JSON.stringify(meta)}` : '';
    return `[${timestamp}] ${level}: ${message}${metaStr}`;
  }

  error(message: string, meta?: any): void {
    if (this.level >= LogLevel.ERROR) {
      console.error(this.formatMessage('ERROR', message, meta));
    }
  }

  warn(message: string, meta?: any): void {
    if (this.level >= LogLevel.WARN) {
      console.warn(this.formatMessage('WARN', message, meta));
    }
  }

  info(message: string, meta?: any): void {
    if (this.level >= LogLevel.INFO) {
      console.log(this.formatMessage('INFO', message, meta));
    }
  }

  debug(message: string, meta?: any): void {
    if (this.level >= LogLevel.DEBUG) {
      console.log(this.formatMessage('DEBUG', message, meta));
    }
  }

  // Request logging
  request(method: string, path: string, statusCode: number, duration: number, meta?: any): void {
    const level = statusCode >= 400 ? 'WARN' : 'INFO';
    const message = `${method} ${path} ${statusCode} (${duration}ms)`;

    if (level === 'WARN') {
      this.warn(message, meta);
    } else {
      this.info(message, meta);
    }
  }

  // Dedicated security audit logging
  securityAudit(event: string, meta?: any): void {
    // Audit logs are critical and should always be output regardless of LogLevel
    const timestamp = new Date().toISOString();
    const metaStr = meta ? ` ${JSON.stringify(meta)}` : '';
    console.error(`[${timestamp}] AUDIT: ${event}${metaStr}`);
  }
}

export const logger = new Logger();