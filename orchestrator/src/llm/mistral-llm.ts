/**
 * Mistral AI LLM Provider
 * Supports Mistral AI API
 */

import axios from 'axios';
import { Message, ToolCall } from '../types';
import { logger } from '../utils/logger';
import { ILLMProvider, LLMGenerateRequest, LLMGenerateResponse, LLMStreamRequest } from './base-llm';

export class MistralLLM implements ILLMProvider {
  private apiKey: string;
  private model: string;
  private baseURL: string = 'https://api.mistral.ai/v1';
  private temperature: number = 0.7;
  private maxTokens: number = 2000;

  constructor(apiKey?: string, model?: string, temperature?: number, maxTokens?: number) {
    this.apiKey = apiKey || process.env.MISTRAL_API_KEY || process.env.LLM_API_KEY || '';
    this.model = model || process.env.LLM_MODEL || 'mistral-large-latest';
    this.temperature = temperature ?? (parseFloat(process.env.LLM_TEMPERATURE || '') || 0.7);
    this.maxTokens = maxTokens ?? (parseInt(process.env.LLM_MAX_TOKENS || '') || 2000);

    if (!this.apiKey) {
      logger.warn('Mistral API key not found. Provider will not be available.');
    }
  }

  /**
   * Get provider name
   */
  getName(): string {
    return 'Mistral AI';
  }

  /**
   * Check if provider is available
   */
  async isAvailable(): Promise<boolean> {
    return !!this.apiKey;
  }

  /**
   * Generate a response using Mistral API
   */
  async generate(request: LLMGenerateRequest): Promise<LLMGenerateResponse> {
    if (!this.apiKey) {
      throw new Error('Mistral API key not configured');
    }

    try {
      logger.info('Mistral: Generating response', { model: this.model });

      const systemPrompt = request.systemPrompt || `You are NeuroCode AI, an intelligent coding assistant. You help developers write, review, and understand code. 
You have access to tools: read_file, write_file, run_command, vector_search, web_search, create_pr.
When you need to use a tool, respond with a JSON block like: {"tool": "tool_name", "args": {...}}`;

      // Build messages array
      const messages: Message[] = [
        { role: 'system', content: systemPrompt },
        ...(request.context || []),
        { role: 'user', content: request.prompt },
      ];

      const response = await axios.post(
        `${this.baseURL}/chat/completions`,
        {
          model: this.model,
          messages: messages.map((m) => ({
            role: m.role,
            content: m.content,
          })),
          temperature: request.temperature ?? this.temperature,
          max_tokens: request.maxTokens ?? this.maxTokens,
        },
        {
          headers: {
            Authorization: `Bearer ${this.apiKey}`,
            'Content-Type': 'application/json',
          },
          timeout: 60000,
        }
      );

      const content = response.data.choices[0].message.content;
      logger.info('Mistral: Response generated', { length: content.length });

      // Parse tool calls from response
      const toolCalls = this.parseToolCalls(content);

      return {
        response: content,
        toolCalls,
        model: this.model,
        usage: {
          promptTokens: response.data.usage?.prompt_tokens,
          completionTokens: response.data.usage?.completion_tokens,
          totalTokens: response.data.usage?.total_tokens,
        },
      };
    } catch (error: any) {
      logger.error('Mistral: Error', { error: error.message });
      throw new Error(`Mistral generation failed: ${error.message}`);
    }
  }

  /**
   * Generate streaming response
   */
  async generateStream(request: LLMStreamRequest): Promise<AsyncGenerator<string>> {
    if (!this.apiKey) {
      throw new Error('Mistral API key not configured');
    }

    const self = this;

    return (async function* () {
      try {
        logger.info('Mistral: Generating code with streaming', { requirement: request.requirement });

        const systemPrompt = request.systemPrompt || 'You are an expert code generator. Generate clean, well-commented code.';

        const response = await axios.post(
          `${self.baseURL}/chat/completions`,
          {
            model: self.model,
            messages: [
              { role: 'system', content: systemPrompt },
              { role: 'user', content: `Generate code for: ${request.requirement}\n\nContext: ${request.context || ''}` },
            ],
            temperature: request.temperature ?? self.temperature,
            max_tokens: request.maxTokens ?? self.maxTokens,
            stream: true,
          },
          {
            headers: {
              Authorization: `Bearer ${self.apiKey}`,
              'Content-Type': 'application/json',
            },
            timeout: 60000,
            responseType: 'stream',
          }
        );

        for await (const chunk of response.data) {
          const lines = chunk.toString().split('\n');
          for (const line of lines) {
            if (line.startsWith('data: ')) {
              const data = line.slice(6);
              if (data === '[DONE]') break;
              try {
                const parsed = JSON.parse(data);
                const content = parsed.choices[0]?.delta?.content || '';
                if (content) yield content;
              } catch (e) {
                // Skip parsing errors
              }
            }
          }
        }
      } catch (error: any) {
        logger.error('Mistral: Streaming error', { error: error.message });
        yield 'Error generating code';
      }
    })();
  }

  /**
   * Parse tool calls from LLM response
   */
  private parseToolCalls(content: string): ToolCall[] {
    const toolCalls: ToolCall[] = [];
    const jsonRegex = /\{"tool":\s*"([^"]+)",\s*"args":\s*({[^}]+})\}/g;

    let match;
    while ((match = jsonRegex.exec(content)) !== null) {
      try {
        const toolName = match[1];
        const args = JSON.parse(match[2]);
        toolCalls.push({ name: toolName, args });
      } catch (e) {
        logger.warn('Failed to parse tool call', { match: match[0] });
      }
    }

    return toolCalls;
  }

  /**
   * Count tokens (rough estimation)
   */
  async countTokens(text: string): Promise<number> {
    // Rough estimation: 1 token ≈ 4 characters
    return Math.ceil(text.length / 4);
  }
}

