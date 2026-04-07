/**
 * Mock LLM for Phase 1 MVP
 * Simulates AI responses with deterministic patterns
 * Ready for OpenAI integration in Phase 2
 */

import { Message, ToolCall } from '../types';
import { logger } from '../utils/logger';

export class MockLLM {
  /**
   * Generate a mock response based on the prompt
   * In Phase 2, this will call OpenAI API
   */
  async generateResponse(
    prompt: string,
    context: Message[] = []
  ): Promise<{ response: string; toolCalls?: ToolCall[] }> {
    logger.info('MockLLM: Generating response', { prompt });

    // Simulate processing delay
    await new Promise((resolve) => setTimeout(resolve, 500));

    // Deterministic responses based on keywords
    if (prompt.toLowerCase().includes('read')) {
      return {
        response: 'I can help you read files. Which file would you like to read?',
        toolCalls: [
          {
            name: 'read_file',
            args: { path: 'src/index.ts' },
          },
        ],
      };
    }

    if (prompt.toLowerCase().includes('write')) {
      return {
        response: 'I can help you write or modify files. What would you like to create?',
        toolCalls: [
          {
            name: 'write_file',
            args: { path: 'src/new-file.ts', content: '// New file content' },
          },
        ],
      };
    }

    if (prompt.toLowerCase().includes('search')) {
      return {
        response: 'Searching the codebase for relevant context...',
        toolCalls: [
          {
            name: 'vector_search',
            args: { query: prompt, topK: 5 },
          },
        ],
      };
    }

    if (prompt.toLowerCase().includes('run') || prompt.toLowerCase().includes('command')) {
      return {
        response: 'I can execute commands. What would you like to run?',
        toolCalls: [
          {
            name: 'run_command',
            args: { command: 'echo "Command executed"' },
          },
        ],
      };
    }

    // Default response
    return {
      response: `I received your message: "${prompt}". In Phase 2, I'll be connected to OpenAI for intelligent responses. For now, I'm providing mock responses to demonstrate the orchestrator flow.`,
    };
  }

  /**
   * Generate a planning response
   * Used by the Planner agent
   */
  async generatePlan(objective: string): Promise<string[]> {
    logger.info('MockLLM: Generating plan', { objective });

    await new Promise((resolve) => setTimeout(resolve, 300));

    return [
      '1. Analyze the objective',
      '2. Search for relevant code context',
      '3. Identify required changes',
      '4. Generate implementation plan',
      '5. Execute changes',
      '6. Review and validate',
    ];
  }

  /**
   * Generate code based on requirements
   * Used by the Coder agent
   */
  async generateCode(requirement: string, context: string): Promise<string> {
    logger.info('MockLLM: Generating code', { requirement });

    await new Promise((resolve) => setTimeout(resolve, 400));

    return `// Generated code for: ${requirement}
// Context: ${context.substring(0, 50)}...

export function generatedFunction() {
  // Implementation will be generated in Phase 2 with OpenAI
  console.log('Mock implementation');
}`;
  }

  /**
   * Generate a review of code
   * Used by the Reviewer agent
   */
  async reviewCode(code: string): Promise<{ issues: string[]; suggestions: string[] }> {
    logger.info('MockLLM: Reviewing code');

    await new Promise((resolve) => setTimeout(resolve, 300));

    return {
      issues: ['Consider adding error handling', 'Add JSDoc comments'],
      suggestions: ['Use const instead of let where possible', 'Add unit tests'],
    };
  }
}

export const mockLLM = new MockLLM();

