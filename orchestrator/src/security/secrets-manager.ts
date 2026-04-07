/**
 * Secrets Manager for NeuroCode AI
 * Phase 4: Secure secrets handling and validation
 */

import { logger } from '../utils/logger';

export interface SecretConfig {
  name: string;
  required: boolean;
  default?: string;
  validate?: (value: string) => boolean;
}

export class SecretsManager {
  private secrets: Map<string, string> = new Map();
  private requiredSecrets: SecretConfig[] = [];

  constructor() {
    this.initializeSecrets();
  }

  /**
   * Initialize secrets from environment
   */
  private initializeSecrets(): void {
    const secretConfigs: SecretConfig[] = [
      { name: 'OPENAI_API_KEY', required: false, validate: (v) => v.startsWith('sk-') },
      { name: 'GITHUB_TOKEN', required: false, validate: (v) => v.startsWith('ghp_') },
      { name: 'GOOGLE_API_KEY', required: false },
      { name: 'DATABASE_URL', required: false },
      { name: 'JWT_SECRET', required: true },
      { name: 'NODE_ENV', required: true, default: 'development' },
    ];

    this.requiredSecrets = secretConfigs;

    for (const config of secretConfigs) {
      const value = process.env[config.name];

      if (!value && config.required && !config.default) {
        logger.error(`SecretsManager: Required secret missing: ${config.name}`);
        throw new Error(`Required secret not found: ${config.name}`);
      }

      if (value) {
        if (config.validate && !config.validate(value)) {
          logger.warn(`SecretsManager: Secret validation failed: ${config.name}`);
        }
        this.secrets.set(config.name, value);
      } else if (config.default) {
        this.secrets.set(config.name, config.default);
      }
    }

    logger.info('SecretsManager: Secrets initialized', {
      count: this.secrets.size,
    });
  }

  /**
   * Get a secret value
   */
  getSecret(name: string): string | undefined {
    const value = this.secrets.get(name);

    if (!value) {
      logger.warn(`SecretsManager: Secret not found: ${name}`);
    }

    return value;
  }

  /**
   * Check if secret exists
   */
  hasSecret(name: string): boolean {
    return this.secrets.has(name);
  }

  /**
   * Validate all required secrets
   */
  validateAll(): { valid: boolean; missing: string[] } {
    const missing: string[] = [];

    for (const config of this.requiredSecrets) {
      if (config.required && !this.secrets.has(config.name)) {
        missing.push(config.name);
      }
    }

    return {
      valid: missing.length === 0,
      missing,
    };
  }

  /**
   * Get all secret names (for logging)
   */
  getSecretNames(): string[] {
    return Array.from(this.secrets.keys());
  }

  /**
   * Mask secret for logging
   */
  maskSecret(value: string): string {
    if (value.length <= 4) {
      return '****';
    }
    return value.substring(0, 4) + '*'.repeat(value.length - 8) + value.substring(value.length - 4);
  }
}

export const secretsManager = new SecretsManager();

