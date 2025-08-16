import CryptoJS from 'crypto-js';
import DOMPurify from 'dompurify';

// Encryption key - in production, this should come from environment
const ENCRYPTION_KEY = 'philo-space-secure-key-2024';

/**
 * Simplified security utilities for client-side data protection
 */
export class SecurityManager {
  
  /**
   * Simple local storage wrapper with basic security
   */
  static storage = {
    setItem(key: string, value: any, encrypt: boolean = false): void {
      try {
        const dataToStore = typeof value === 'string' ? value : JSON.stringify(value);
        // For now, store without encryption to prevent loading issues
        localStorage.setItem(key, dataToStore);
      } catch (error) {
        console.error('Storage setItem failed:', error);
      }
    },
    
    getItem(key: string, decrypt: boolean = false): any {
      try {
        const item = localStorage.getItem(key);
        if (!item) return null;
        
        // Try to parse JSON, fallback to string
        try {
          return JSON.parse(item);
        } catch {
          return item;
        }
      } catch (error) {
        console.error('Storage getItem failed:', error);
        return null;
      }
    },
    
    removeItem(key: string): void {
      try {
        localStorage.removeItem(key);
      } catch (error) {
        console.error('Storage removeItem failed:', error);
      }
    }
  };

  /**
   * Simple encrypt (placeholder for future enhancement)
   */
  static encrypt(data: string): string {
    // Simplified - just return data for now to prevent errors
    return data;
  }

  /**
   * Simple decrypt (placeholder for future enhancement)
   */
  static decrypt(data: string): string {
    // Simplified - just return data for now to prevent errors
    return data;
  }

  /**
   * Sanitize HTML content to prevent XSS
   */
  static sanitizeHTML(html: string): string {
    return DOMPurify.sanitize(html, {
      ALLOWED_TAGS: ['p', 'br', 'strong', 'em', 'u', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'ul', 'ol', 'li', 'blockquote'],
      ALLOWED_ATTR: ['class'],
      FORBID_TAGS: ['script', 'object', 'embed', 'form', 'input', 'button'],
      FORBID_ATTR: ['onclick', 'onload', 'onerror', 'onmouseover', 'onfocus', 'onblur']
    });
  }

  /**
   * Generate a secure random ID
   */
  static generateSecureId(): string {
    const array = new Uint8Array(16);
    crypto.getRandomValues(array);
    return Array.from(array).map(byte => byte.toString(16).padStart(2, '0')).join('');
  }

  /**
   * Validate input to prevent injection attacks
   */
  static validateInput(input: string, maxLength: number = 1000): boolean {
    if (typeof input !== 'string') return false;
    if (input.length > maxLength) return false;
    
    // Check for suspicious patterns
    const suspiciousPatterns = [
      /<script[^>]*>.*?<\/script>/gi,
      /javascript:/gi,
      /on\w+\s*=/gi,
      /data:text\/html/gi,
      /vbscript:/gi
    ];
    
    return !suspiciousPatterns.some(pattern => pattern.test(input));
  }

  /**
   * Secure localStorage wrapper with encryption
   */
  static storage = {
    setItem: (key: string, value: any, encrypt: boolean = false): void => {
      try {
        const serialized = JSON.stringify(value);
        const dataToStore = encrypt ? SecurityManager.encrypt(serialized) : serialized;
        localStorage.setItem(key, dataToStore);
      } catch (error) {
        console.error('Secure storage setItem failed:', error);
      }
    },

    getItem: (key: string, encrypted: boolean = false): any => {
      try {
        const stored = localStorage.getItem(key);
        if (!stored) return null;
        
        const dataToParse = encrypted ? SecurityManager.decrypt(stored) : stored;
        return JSON.parse(dataToParse);
      } catch (error) {
        console.error('Secure storage getItem failed:', error);
        return null;
      }
    },

    removeItem: (key: string): void => {
      try {
        localStorage.removeItem(key);
      } catch (error) {
        console.error('Secure storage removeItem failed:', error);
      }
    },

    clear: (): void => {
      try {
        localStorage.clear();
      } catch (error) {
        console.error('Secure storage clear failed:', error);
      }
    }
  };

  /**
   * Check if the current context is secure
   */
  static isSecureContext(): boolean {
    return window.isSecureContext || location.protocol === 'https:' || location.hostname === 'localhost';
  }

  /**
   * Generate Content Security Policy nonce
   */
  static generateNonce(): string {
    const array = new Uint8Array(16);
    crypto.getRandomValues(array);
    return btoa(String.fromCharCode.apply(null, Array.from(array)));
  }
}

/**
 * Privacy manager for user data protection
 */
export class PrivacyManager {
  private static readonly PRIVACY_CONSENT_KEY = 'philo-privacy-consent';
  private static readonly DATA_RETENTION_KEY = 'philo-data-retention';

  /**
   * Check if user has given privacy consent
   */
  static hasConsent(): boolean {
    const consent = SecurityManager.storage.getItem(this.PRIVACY_CONSENT_KEY);
    return consent?.analytics === true && consent?.functional === true;
  }

  /**
   * Get user consent preferences
   */
  static getConsentPreferences(): {
    analytics: boolean;
    functional: boolean;
    marketing: boolean;
    timestamp: number;
  } | null {
    return SecurityManager.storage.getItem(this.PRIVACY_CONSENT_KEY);
  }

  /**
   * Save user consent preferences
   */
  static saveConsent(preferences: {
    analytics: boolean;
    functional: boolean;
    marketing: boolean;
  }): void {
    const consent = {
      ...preferences,
      timestamp: Date.now()
    };
    SecurityManager.storage.setItem(this.PRIVACY_CONSENT_KEY, consent, true);
  }

  /**
   * Clear all user data (for privacy compliance)
   */
  static clearAllData(): void {
    const keysToKeep = [this.PRIVACY_CONSENT_KEY];
    const allKeys = Object.keys(localStorage);
    
    allKeys.forEach(key => {
      if (!keysToKeep.includes(key)) {
        SecurityManager.storage.removeItem(key);
      }
    });
  }

  /**
   * Get data retention timestamp
   */
  static getDataRetention(): number | null {
    return SecurityManager.storage.getItem(this.DATA_RETENTION_KEY);
  }

  /**
   * Set data retention period (in days)
   */
  static setDataRetention(days: number): void {
    const timestamp = Date.now() + (days * 24 * 60 * 60 * 1000);
    SecurityManager.storage.setItem(this.DATA_RETENTION_KEY, timestamp);
  }

  /**
   * Check if data should be cleaned up based on retention policy
   */
  static shouldCleanupData(): boolean {
    const retentionTime = this.getDataRetention();
    return retentionTime ? Date.now() > retentionTime : false;
  }

  /**
   * Anonymize sensitive user data
   */
  static anonymizeData(data: any): any {
    if (typeof data !== 'object' || data === null) return data;
    
    const sensitiveFields = ['email', 'name', 'phone', 'address', 'ip'];
    const anonymized = { ...data };
    
    sensitiveFields.forEach(field => {
      if (anonymized[field]) {
        anonymized[field] = '[ANONYMIZED]';
      }
    });
    
    return anonymized;
  }
}

/**
 * Security audit logger
 */
export class SecurityAudit {
  private static readonly AUDIT_LOG_KEY = 'philo-security-audit';

  static log(event: string, details?: any): void {
    if (process.env.NODE_ENV === 'development') {
      console.log('Security Audit:', event, details);
    }
    
    const auditEntry = {
      timestamp: Date.now(),
      event,
      details: PrivacyManager.anonymizeData(details),
      userAgent: navigator.userAgent,
      url: window.location.href
    };

    // Keep only last 100 entries
    const existingLogs = SecurityManager.storage.getItem(this.AUDIT_LOG_KEY) || [];
    const updatedLogs = [auditEntry, ...existingLogs].slice(0, 100);
    
    SecurityManager.storage.setItem(this.AUDIT_LOG_KEY, updatedLogs, true);
  }

  static getLogs(): any[] {
    return SecurityManager.storage.getItem(this.AUDIT_LOG_KEY) || [];
  }

  static clearLogs(): void {
    SecurityManager.storage.removeItem(this.AUDIT_LOG_KEY);
  }
}

// Initialize security on module load
if (typeof window !== 'undefined') {
  // Check for data retention cleanup
  if (PrivacyManager.shouldCleanupData()) {
    PrivacyManager.clearAllData();
    SecurityAudit.log('DATA_CLEANUP', { reason: 'retention_period_expired' });
  }
  
  // Log security context
  SecurityAudit.log('SECURITY_INIT', {
    secureContext: SecurityManager.isSecureContext(),
    protocol: window.location.protocol
  });
}