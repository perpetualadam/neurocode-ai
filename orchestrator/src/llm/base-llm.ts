/**
 * Base LLM Provider Interface
 * Defines the contract for all LLM provider implementations
 * Supports both streaming and non-streaming responses
 */

import { Message, ToolCall } from '../types';

/**
 * Request object for LLM generation
 */
export interface LLMGenerateRequest {
  prompt: string;
  context?: Message[];
  temperature?: number;
  maxTokens?: number;
  systemPrompt?: string;
}

/**
 * Response object from LLM generation
 */
export interface LLMGenerateResponse {
  response: string;
  toolCalls?: ToolCall[];
  model?: string;
  usage?: {
    promptTokens?: number;
    completionTokens?: number;
    totalTokens?: number;
  };
}

/**
 * Streaming request object
 */
export interface LLMStreamRequest {
  requirement: string;
  context?: string;
  temperature?: number;
  maxTokens?: number;
  systemPrompt?: string;
}

/**
 * Base interface for all LLM providers
 */
export interface ILLMProvider {
  /**
   * Generate a response from the LLM
   * @param request - The generation request
   * @returns Promise with the generated response
   */
  generate(request: LLMGenerateRequest): Promise<LLMGenerateResponse>;

  /**
   * Generate a streaming response from the LLM
   * @param request - The streaming request
   * @returns AsyncGenerator that yields response chunks
   */
  generateStream(request: LLMStreamRequest): Promise<AsyncGenerator<string>>;

  /**
   * Check if the provider is available and properly configured
   * @returns Promise<boolean> - true if provider is available
   */
  isAvailable(): Promise<boolean>;

  /**
   * Get the name of the provider
   * @returns string - provider name
   */
  getName(): string;

  /**
   * Count tokens in a text (for rate limiting and cost estimation)
   * @param text - The text to count tokens for
   * @returns Promise<number> - estimated token count
   */
  countTokens(text: string): Promise<number>;
}

/**
 * Configuration for LLM providers
 */
export interface LLMProviderConfig {
  provider: 'openai' | 'anthropic' | 'groq' | 'xai' | 'mistral' | 'local' | 'azure-openai' | 'mock';
  apiKey?: string;
  baseUrl?: string;
  model: string;
  temperature?: number;
  maxTokens?: number;
}

