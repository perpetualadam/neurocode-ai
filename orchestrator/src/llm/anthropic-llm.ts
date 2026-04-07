/**
 * Anthropic Claude LLM Provider
 * Supports Claude 3 models via Anthropic API
 */

import axios from 'axios';
import { Message, ToolCall } from '../types';
import { logger } from '../utils/logger';
import { ILLMProvider, LLMGenerateRequest, LLMGenerateResponse, LLMStreamRequest } from './base-llm';

export class AnthropicLLM implements ILLMProvider {
  private apiKey: string;
  private model: string;
  private baseURL: string = 'https://api.anthropic.com/v1';
  private temperature: number = 0.7;
  private maxTokens: number = 2000;

  constructor(apiKey?: string, model?: string, temperature?: number, maxTokens?: number) {
    this.apiKey = apiKey || process.env.ANTHROPIC_API_KEY || process.env.LLM_API_KEY || '';
    this.model = model || process.env.LLM_MODEL || 'claude-3-opus-20240229';
    this.temperature = temperature ?? (parseFloat(process.env.LLM_TEMPERATURE || '') || 0.7);
    this.maxTokens = maxTokens ?? (parseInt(process.env.LLM_MAX_TOKENS || '') || 2000);

    if (!this.apiKey) {
      logger.warn('Anthropic API key not found. Provider will not be available.');
    }
  }

  /**
   * Get provider name
   */
  getName(): string {
    return 'Anthropic Claude';
  }

  /**
   * Check if provider is available
   */
  async isAvailable(): Promise<boolean> {
    return !!this.apiKey;
  }

  /**
   * Generate a response using Anthropic API
   */
  async generate(request: LLMGenerateRequest): Promise<LLMGenerateResponse> {
    if (!this.apiKey) {
      throw new Error('Anthropic API key not configured');
    }

    try {
      logger.info('Anthropic: Generating response', { model: this.model });

      const systemPrompt = request.systemPrompt || `You are NeuroCode AI, an intelligent coding assistant. You help developers write, review, and understand code. 
You have access to tools: read_file, write_file, run_command, vector_search, web_search, create_pr.
When you need to use a tool, respond with a JSON block like: {"tool": "tool_name", "args": {...}}`;

      // Build messages array (Anthropic format)
      const messages = (request.context || [])
        .concat([{ role: 'user' as const, content: request.prompt }])
        .map((m) => ({
          role: m.role,
          content: m.content,
        }));

      const response = await axios.post(
        `${this.baseURL}/messages`,
        {
          model: this.model,
          max_tokens: request.maxTokens ?? this.maxTokens,
          system: systemPrompt,
          messages,
          temperature: request.temperature ?? this.temperature,
        },
        {
          headers: {
            'x-api-key': this.apiKey,
            'anthropic-version': '2023-06-01',
            'content-type': 'application/json',
          },
          timeout: 60000,
        }
      );

      const content = response.data.content[0].text;
      logger.info('Anthropic: Response generated', { length: content.length });

      // Parse tool calls from response
      const toolCalls = this.parseToolCalls(content);

      return {
        response: content,
        toolCalls,
        model: this.model,
        usage: {
          promptTokens: response.data.usage?.input_tokens,
          completionTokens: response.data.usage?.output_tokens,
        },
      };
    } catch (error: any) {
      logger.error('Anthropic: Error', { error: error.message });
      throw new Error(`Anthropic generation failed: ${error.message}`);
    }
  }

  /**
   * Generate streaming response
   */
  async generateStream(request: LLMStreamRequest): Promise<AsyncGenerator<string>> {
    if (!this.apiKey) {
      throw new Error('Anthropic API key not configured');
    }

    const self = this;

    return (async function* () {
      try {
        logger.info('Anthropic: Generating code with streaming', { requirement: request.requirement });

        const systemPrompt = request.systemPrompt || 'You are an expert code generator. Generate clean, well-commented code.';

        const response = await axios.post(
          `${self.baseURL}/messages`,
          {
            model: self.model,
            max_tokens: request.maxTokens ?? self.maxTokens,
            system: systemPrompt,
            messages: [
              { role: 'user', content: `Generate code for: ${request.requirement}\n\nContext: ${request.context || ''}` },
            ],
            temperature: request.temperature ?? self.temperature,
            stream: true,
          },
          {
            headers: {
              'x-api-key': self.apiKey,
              'anthropic-version': '2023-06-01',
              'content-type': 'application/json',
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
              try {
                const parsed = JSON.parse(data);
                if (parsed.type === 'content_block_delta' && parsed.delta?.type === 'text_delta') {
                  yield parsed.delta.text;
                }
              } catch (e) {
                // Skip parsing errors
              }
            }
          }
        }
      } catch (error: any) {
        logger.error('Anthropic: Streaming error', { error: error.message });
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
    // Rough estimation: 1 token ≈ 3.5 characters for Claude
    return Math.ceil(text.length / 3.5);
  }
}

