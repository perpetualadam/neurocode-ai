/**
 * Planner-Tuner Agent
 * Phase 2: Adaptive planning with feedback and learning
 * Adjusts strategies based on execution results
 */

import { Message, AgentState, OrchestratorResponse } from '../types';
import { openaiLLM } from '../llm/openai-llm';
import { logger } from '../utils/logger';
import { v4 as uuidv4 } from 'uuid';

export interface ExecutionFeedback {
  stepIndex: number;
  success: boolean;
  output?: string;
  error?: string;
  duration: number;
}

export interface AdaptivePlan {
  steps: string[];
  reasoning: string;
  confidence: number;
  alternatives: string[][];
}

export class PlannerTunerAgent {
  private id: string = uuidv4();
  private name: 'planner-tuner' = 'planner-tuner';
  private status: AgentState['status'] = 'idle';
  private executionHistory: ExecutionFeedback[] = [];
  private planHistory: AdaptivePlan[] = [];

  /**
   * Create an adaptive plan based on objective and feedback
   */
  async createAdaptivePlan(
    objective: string,
    previousFeedback: ExecutionFeedback[] = []
  ): Promise<AdaptivePlan> {
    logger.info('PlannerTuner: Creating adaptive plan', { objective });

    this.status = 'thinking';

    try {
      let feedbackContext = '';
      if (previousFeedback.length > 0) {
        feedbackContext = `\n\nPrevious execution feedback:\n${previousFeedback
          .map(
            (f) =>
              `Step ${f.stepIndex}: ${f.success ? 'Success' : 'Failed'} (${f.duration}ms)\n${f.output || f.error}`
          )
          .join('\n')}`;
      }

      const prompt = `Create an adaptive execution plan for the following objective:

${objective}${feedbackContext}

Provide:
1. Optimized step-by-step plan
2. Reasoning for each step
3. Confidence level (0-1)
4. Alternative approaches if primary fails

Format as JSON:
{
  "steps": ["step1", "step2", ...],
  "reasoning": "explanation",
  "confidence": 0.95,
  "alternatives": [["alt1", "alt2"], ["alt3", "alt4"]]
}`;

      const response = await openaiLLM.generateResponse(prompt);

      // Parse JSON response
      const jsonMatch = response.response.match(/\{[\s\S]*\}/);
      const plan = jsonMatch ? JSON.parse(jsonMatch[0]) : this.getDefaultPlan(objective);

      this.planHistory.push(plan);
      this.status = 'complete';

      return plan;
    } catch (error) {
      logger.error('PlannerTuner: Error creating plan', { error });
      this.status = 'idle';
      return this.getDefaultPlan(objective);
    }
  }

  /**
   * Evaluate execution and suggest adjustments
   */
  async evaluateAndAdjust(
    plan: AdaptivePlan,
    feedback: ExecutionFeedback[]
  ): Promise<{ adjustedPlan: AdaptivePlan; recommendations: string[] }> {
    logger.info('PlannerTuner: Evaluating execution', { feedbackCount: feedback.length });

    this.status = 'thinking';
    this.executionHistory.push(...feedback);

    try {
      const failedSteps = feedback.filter((f) => !f.success);
      const successRate = ((feedback.length - failedSteps.length) / feedback.length) * 100;

      const prompt = `Evaluate the execution of the following plan and suggest adjustments:

Original Plan:
${plan.steps.map((s, i) => `${i + 1}. ${s}`).join('\n')}

Execution Results:
${feedback
  .map(
    (f) =>
      `Step ${f.stepIndex + 1}: ${f.success ? '✓ Success' : '✗ Failed'} (${f.duration}ms)\n${f.output || f.error}`
  )
  .join('\n')}

Success Rate: ${successRate.toFixed(1)}%

Provide:
1. Analysis of what went wrong
2. Adjusted plan
3. Specific recommendations
4. Risk assessment

Format as JSON:
{
  "analysis": "...",
  "adjustedPlan": ["step1", "step2", ...],
  "recommendations": ["rec1", "rec2", ...],
  "riskLevel": "low|medium|high"
}`;

      const response = await openaiLLM.generateResponse(prompt);

      const jsonMatch = response.response.match(/\{[\s\S]*\}/);
      const evaluation = jsonMatch ? JSON.parse(jsonMatch[0]) : {};

      const adjustedPlan: AdaptivePlan = {
        steps: evaluation.adjustedPlan || plan.steps,
        reasoning: evaluation.analysis || plan.reasoning,
        confidence: Math.max(0, plan.confidence - 0.1),
        alternatives: plan.alternatives,
      };

      this.status = 'complete';

      return {
        adjustedPlan,
        recommendations: evaluation.recommendations || [],
      };
    } catch (error) {
      logger.error('PlannerTuner: Error evaluating', { error });
      this.status = 'idle';

      return {
        adjustedPlan: plan,
        recommendations: ['Review execution logs for details'],
      };
    }
  }

  /**
   * Get learning insights from execution history
   */
  async getLearningInsights(): Promise<{
    successRate: number;
    commonFailures: string[];
    optimizations: string[];
  }> {
    logger.info('PlannerTuner: Analyzing learning insights');

    const totalExecutions = this.executionHistory.length;
    const successfulExecutions = this.executionHistory.filter((f) => f.success).length;
    const successRate = totalExecutions > 0 ? (successfulExecutions / totalExecutions) * 100 : 0;

    // Analyze common failures
    const failures = this.executionHistory.filter((f) => !f.success);
    const commonFailures = failures
      .map((f) => f.error || 'Unknown error')
      .filter((e, i, arr) => arr.indexOf(e) === i)
      .slice(0, 5);

    // Generate optimizations
    const optimizations = [
      successRate < 70 ? 'Consider breaking down complex steps' : '',
      failures.length > 0 ? 'Add error handling for common failures' : '',
      this.planHistory.length > 3 ? 'Patterns emerging - consider caching strategies' : '',
    ].filter((o) => o);

    return {
      successRate,
      commonFailures,
      optimizations,
    };
  }

  /**
   * Get default plan (fallback)
   */
  private getDefaultPlan(objective: string): AdaptivePlan {
    return {
      steps: [
        'Analyze objective',
        'Search for relevant context',
        'Identify required changes',
        'Generate implementation',
        'Review and validate',
      ],
      reasoning: `Default plan for: ${objective}`,
      confidence: 0.7,
      alternatives: [
        ['Alternative approach 1', 'Alternative approach 2'],
        ['Fallback strategy 1', 'Fallback strategy 2'],
      ],
    };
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

  /**
   * Get execution statistics
   */
  getStats() {
    return {
      totalExecutions: this.executionHistory.length,
      successfulExecutions: this.executionHistory.filter((f) => f.success).length,
      totalPlans: this.planHistory.length,
      averageConfidence:
        this.planHistory.length > 0
          ? this.planHistory.reduce((sum, p) => sum + p.confidence, 0) / this.planHistory.length
          : 0,
    };
  }
}

export const plannerTunerAgent = new PlannerTunerAgent();