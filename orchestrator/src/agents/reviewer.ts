/**
 * Reviewer Agent
 * Reviews code for quality, security, and best practices
 * Provides feedback and suggestions
 */

import { AgentState, OrchestratorResponse } from '../types';
import { mockLLM } from '../llm/mock-llm';
import { logger } from '../utils/logger';
import { v4 as uuidv4 } from 'uuid';

export class ReviewerAgent {
  private id: string = uuidv4();
  private name: 'reviewer' = 'reviewer';
  private status: AgentState['status'] = 'idle';

  /**
   * Review code for quality and issues
   */
  async reviewCode(code: string): Promise<OrchestratorResponse> {
    logger.info('Reviewer: Starting code review', { codeLength: code.length });

    this.status = 'thinking';

    try {
      // Review code using LLM
      const review = await mockLLM.reviewCode(code);

      logger.info('Reviewer: Review complete', {
        issues: review.issues.length,
        suggestions: review.suggestions.length,
      });

      const reviewSummary = `
Code Review Results:
Issues Found: ${review.issues.length}
${review.issues.map((issue) => `- ${issue}`).join('\n')}

Suggestions: ${review.suggestions.length}
${review.suggestions.map((suggestion) => `- ${suggestion}`).join('\n')}
      `.trim();

      this.status = 'complete';

      return {
        response: `Code review complete. Found ${review.issues.length} issues and ${review.suggestions.length} suggestions.`,
        agentStates: [
          {
            id: this.id,
            name: this.name,
            status: this.status,
            currentTask: 'code-review',
            output: reviewSummary,
          },
        ],
      };
    } catch (error) {
      logger.error('Reviewer: Error during code review', { error });
      this.status = 'idle';

      return {
        response: 'Error during code review',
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

export const reviewerAgent = new ReviewerAgent();

