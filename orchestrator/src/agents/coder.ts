/**
 * Coder Agent
 * Generates and modifies code based on requirements
 * Executes tool calls for file operations
 */

import { Message, AgentState, OrchestratorResponse, ToolCall } from '../types';
import { mockLLM } from '../llm/mock-llm';
import { executeTool } from '../tools';
import { logger } from '../utils/logger';
import { v4 as uuidv4 } from 'uuid';

export class CoderAgent {
  private id: string = uuidv4();
  private name: 'coder' = 'coder';
  private status: AgentState['status'] = 'idle';

  /**
   * Generate code based on requirements
   */
  async generateCode(
    requirement: string,
    context: string = '',
    toolCalls: ToolCall[] = []
  ): Promise<OrchestratorResponse> {
    logger.info('Coder: Starting code generation', { requirement });

    this.status = 'executing';

    try {
      // Generate code using LLM
      const generatedCode = await mockLLM.generateCode(requirement, context);

      logger.info('Coder: Code generated', { length: generatedCode.length });

      // Execute tool calls if provided
      const executedTools: Array<{ name: string; result: any }> = [];

      for (const toolCall of toolCalls) {
        logger.info('Coder: Executing tool', { tool: toolCall.name });
        const result = await executeTool(toolCall.name, toolCall.args);
        executedTools.push({ name: toolCall.name, result });
      }

      this.status = 'complete';

      return {
        response: `Generated code for: ${requirement}`,
        toolCalls,
        agentStates: [
          {
            id: this.id,
            name: this.name,
            status: this.status,
            currentTask: 'code-generation',
            output: generatedCode,
          },
        ],
      };
    } catch (error) {
      logger.error('Coder: Error during code generation', { error });
      this.status = 'idle';

      return {
        response: 'Error during code generation',
        agentStates: [
          {
            id: this.id,
            name: this.name,
            status: 'idle',
            currentTask: 'error',
          },
        ],
      };
    }
  }

  /**
   * Get current agent state
   */
  getState(): AgentState {
    return {
      id: this.id,
      name: this.name,
      status: this.status,
    };
  }
}

export const coderAgent = new CoderAgent();

