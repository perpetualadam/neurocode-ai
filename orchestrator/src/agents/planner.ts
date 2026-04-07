/**
 * Planner Agent
 * Analyzes objectives and creates execution plans
 * Coordinates with other agents
 */

import { Message, AgentState, OrchestratorResponse } from '../types';
import { mockLLM } from '../llm/mock-llm';
import { logger } from '../utils/logger';
import { v4 as uuidv4 } from 'uuid';

export class PlannerAgent {
  private id: string = uuidv4();
  private name: 'planner' = 'planner';
  private status: AgentState['status'] = 'idle';

  /**
   * Analyze a user prompt and create a plan
   */
  async plan(prompt: string, context: Message[] = []): Promise<OrchestratorResponse> {
    logger.info('Planner: Starting planning phase', { prompt });

    this.status = 'thinking';

    try {
      // Generate plan using LLM
      const planSteps = await mockLLM.generatePlan(prompt);

      logger.info('Planner: Plan generated', { steps: planSteps.length });

      // Generate reasoning
      const reasoning = `
Planner Analysis:
- Objective: ${prompt}
- Context messages: ${context.length}
- Generated ${planSteps.length} steps

Plan:
${planSteps.map((step, i) => `${i + 1}. ${step}`).join('\n')}
      `.trim();

      this.status = 'complete';

      return {
        response: `I've created a plan with ${planSteps.length} steps to accomplish your objective.`,
        reasoning,
        agentStates: [
          {
            id: this.id,
            name: this.name,
            status: this.status,
            currentTask: 'planning',
            output: planSteps.join('\n'),
          },
        ],
      };
    } catch (error) {
      logger.error('Planner: Error during planning', { error });
      this.status = 'idle';

      return {
        response: 'Error during planning phase',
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

export const plannerAgent = new PlannerAgent();

