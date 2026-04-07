/**
 * Local LLM Provider
 * Supports OpenAI-compatible local endpoints (Ollama, LM Studio, LocalAI, etc.)
 */

import axios from 'axios';
import { Message, ToolCall } from '../types';
import { logger } from '../utils/logger';
import { ILLMProvider, LLMGenerateRequest, LLMGenerateResponse, LLMStreamRequest } from './base-llm';

export class LocalLLM implements ILLMProvider {
  private baseURL: string;
  private model: string;
  private temperature: number = 0.7;
  private maxTokens: number = 2000;

  constructor(baseURL?: string, model?: string, temperature?: number, maxTokens?: number) {
    this.baseURL = baseURL || process.env.LLM_BASE_URL || 'http://localhost:11434';
    this.model = model || process.env.LLM_MODEL || 'llama2';
    this.temperature = temperature ?? (parseFloat(process.env.LLM_TEMPERATURE || '') || 0.7);
    this.maxTokens = maxTokens ?? (parseInt(process.env.LLM_MAX_TOKENS || '') || 2000);

    logger.info('LocalLLM: Initialized', { baseURL: this.baseURL, model: this.model });
  }

  /**
   * Get provider name
   */
  getName(): string {
    return 'Local LLM';
  }

  /**
   * Check if provider is available
   */
  async isAvailable(): Promise<boolean> {
    try {
      const response = await axios.get(`${this.baseURL}/api/tags`, { timeout: 5000 });
      return response.status === 200;
    } catch (error) {
      logger.warn('LocalLLM: Not available', { baseURL: this.baseURL });
      return false;
    }
  }

  /**
   * Generate a response using local LLM
   */
  async generate(request: LLMGenerateRequest): Promise<LLMGenerateResponse> {
    try {
      logger.info('LocalLLM: Generating response', { model: this.model });

      const systemPrompt = request.systemPrompt || `You are NeuroCode AI, an intelligent coding assistant. You help developers write, review, and understand code. 
You have access to tools: read_file, write_file, run_command, vector_search, web_search, create_pr.
When you need to use a tool, respond with a JSON block like: {"tool": "tool_name", "args": {...}}`;

      // Build messages array
      const messages: Message[] = [
        { role: 'system', content: systemPrompt },
        ...(request.context || []),
        { role: 'user', content: request.prompt },
      ];

      // Convert to OpenAI-compatible format
      const formattedMessages = messages.map((m) => ({
        role: m.role,
        content: m.content,
      }));

      const response = await axios.post(
        `${this.baseURL}/v1/chat/completions`,
        {
          model: this.model,
          messages: formattedMessages,
          temperature: request.temperature ?? this.temperature,
          max_tokens: request.maxTokens ?? this.maxTokens,
        },
        { timeout: 60000 }
      );

      const content = response.data.choices[0].message.content;
      logger.info('LocalLLM: Response generated', { length: content.length });

      // Parse tool calls from response
      const toolCalls = this.parseToolCalls(content);

      return {
        response: content,
        toolCalls,
        model: this.model,
      };
    } catch (error: any) {
      logger.error('LocalLLM: Error', { error: error.message });
      throw new Error(`LocalLLM generation failed: ${error.message}`);
    }
  }

  /**
   * Generate streaming response
   */
  async generateStream(request: LLMStreamRequest): Promise<AsyncGenerator<string>> {
    const self = this;

    return (async function* () {
      try {
        logger.info('LocalLLM: Generating code with streaming', { requirement: request.requirement });

        const systemPrompt = request.systemPrompt || 'You are an expert code generator. Generate clean, well-commented code.';

        const response = await axios.post(
          `${self.baseURL}/v1/chat/completions`,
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
          { timeout: 60000, responseType: 'stream' }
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
        logger.error('LocalLLM: Streaming error', { error: error.message });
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

