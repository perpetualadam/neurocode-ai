/**
 * LLM Factory
 * Creates and returns the appropriate LLM provider based on environment configuration
 */

import { logger } from '../utils/logger';
import { ILLMProvider, LLMProviderConfig } from './base-llm';
import { OpenAILLM } from './openai-llm';
import { AnthropicLLM } from './anthropic-llm';
import { GroqLLM } from './groq-llm';
import { xAILLM } from './xai-llm';
import { MistralLLM } from './mistral-llm';
import { LocalLLM } from './local-llm';
import { mockLLM } from './mock-llm';

/**
 * Get LLM provider configuration from environment
 */
function getConfig(): LLMProviderConfig {
  const provider = (process.env.LLM_PROVIDER || 'openai') as any;
  const apiKey = process.env.LLM_API_KEY || process.env.OPENAI_API_KEY;
  const baseUrl = process.env.LLM_BASE_URL;
  const model = process.env.LLM_MODEL;
  const temperature = process.env.LLM_TEMPERATURE ? parseFloat(process.env.LLM_TEMPERATURE) : undefined;
  const maxTokens = process.env.LLM_MAX_TOKENS ? parseInt(process.env.LLM_MAX_TOKENS) : undefined;

  return {
    provider,
    apiKey,
    baseUrl,
    model,
    temperature,
    maxTokens,
  };
}

/**
 * Validate configuration for the selected provider
 */
function validateConfig(config: LLMProviderConfig): { valid: boolean; error?: string } {
  switch (config.provider) {
    case 'openai':
    case 'anthropic':
    case 'groq':
    case 'xai':
    case 'mistral':
      if (!config.apiKey) {
        return { valid: false, error: `${config.provider} provider requires LLM_API_KEY or provider-specific API key` };
      }
      break;

    case 'local':
      if (!config.baseUrl) {
        return { valid: false, error: 'local provider requires LLM_BASE_URL (e.g., http://localhost:11434)' };
      }
      break;

    case 'azure-openai':
      if (!config.apiKey || !config.baseUrl) {
        return { valid: false, error: 'azure-openai provider requires both LLM_API_KEY and LLM_BASE_URL' };
      }
      break;

    case 'mock':
      // Mock provider doesn't require any configuration
      break;

    default:
      return { valid: false, error: `Unknown provider: ${config.provider}` };
  }

  return { valid: true };
}

/**
 * Create LLM provider instance
 */
export function createLLMProvider(): ILLMProvider {
  const config = getConfig();

  logger.info('LLM Factory: Creating provider', { provider: config.provider });

  // Validate configuration
  const validation = validateConfig(config);
  if (!validation.valid) {
    logger.warn(`LLM Factory: ${validation.error}. Falling back to mock LLM.`);
    return mockLLM;
  }

  try {
    switch (config.provider) {
      case 'openai':
        return new OpenAILLM(config.apiKey, config.model, config.temperature, config.maxTokens);

      case 'anthropic':
        return new AnthropicLLM(config.apiKey, config.model, config.temperature, config.maxTokens);

      case 'groq':
        return new GroqLLM(config.apiKey, config.model, config.temperature, config.maxTokens);

      case 'xai':
        return new xAILLM(config.apiKey, config.model, config.temperature, config.maxTokens);

      case 'mistral':
        return new MistralLLM(config.apiKey, config.model, config.temperature, config.maxTokens);

      case 'local':
        return new LocalLLM(config.baseUrl, config.model, config.temperature, config.maxTokens);

      case 'azure-openai':
        // Azure OpenAI uses OpenAI SDK with custom base URL
        return new OpenAILLM(config.apiKey, config.model, config.temperature, config.maxTokens);

      case 'mock':
        return mockLLM;

      default:
        logger.warn(`Unknown provider: ${config.provider}. Using mock LLM.`);
        return mockLLM;
    }
  } catch (error: any) {
    logger.error('LLM Factory: Error creating provider', { error: error.message });
    logger.warn('Falling back to mock LLM');
    return mockLLM;
  }
}

/**
 * Get list of available providers
 */
export function getAvailableProviders(): string[] {
  return ['openai', 'anthropic', 'groq', 'xai', 'mistral', 'local', 'azure-openai', 'mock'];
}

/**
 * Get provider configuration info
 */
export function getProviderInfo(provider: string): { name: string; description: string; requiredEnvVars: string[] } {
  const info: Record<string, any> = {
    openai: {
      name: 'OpenAI',
      description: 'OpenAI GPT-4 and other models',
      requiredEnvVars: ['LLM_API_KEY or OPENAI_API_KEY'],
    },
    anthropic: {
      name: 'Anthropic Claude',
      description: 'Anthropic Claude 3 models',
      requiredEnvVars: ['LLM_API_KEY or ANTHROPIC_API_KEY'],
    },
    groq: {
      name: 'Groq',
      description: 'Groq fast LLM inference',
      requiredEnvVars: ['LLM_API_KEY or GROQ_API_KEY'],
    },
    xai: {
      name: 'xAI Grok',
      description: 'xAI Grok models',
      requiredEnvVars: ['LLM_API_KEY or XAI_API_KEY'],
    },
    mistral: {
      name: 'Mistral AI',
      description: 'Mistral AI models',
      requiredEnvVars: ['LLM_API_KEY or MISTRAL_API_KEY'],
    },
    local: {
      name: 'Local LLM',
      description: 'OpenAI-compatible local endpoints (Ollama, LM Studio, LocalAI)',
      requiredEnvVars: ['LLM_BASE_URL'],
    },
    'azure-openai': {
      name: 'Azure OpenAI',
      description: 'Azure OpenAI Service',
      requiredEnvVars: ['LLM_API_KEY', 'LLM_BASE_URL'],
    },
    mock: {
      name: 'Mock LLM',
      description: 'Mock LLM for testing',
      requiredEnvVars: [],
    },
  };

  return info[provider] || { name: 'Unknown', description: 'Unknown provider', requiredEnvVars: [] };
}

/**
 * Singleton instance
 */
let llmInstance: ILLMProvider | null = null;

/**
 * Get or create LLM provider instance (singleton)
 */
export function getLLMProvider(): ILLMProvider {
  if (!llmInstance) {
    llmInstance = createLLMProvider();
  }
  return llmInstance;
}

/**
 * Reset LLM provider (useful for testing)
 */
export function resetLLMProvider(): void {
  llmInstance = null;
}

