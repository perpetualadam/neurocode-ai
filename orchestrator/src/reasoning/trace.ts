/**
 * Reasoning Trace System for NeuroCode AI
 * Phase 3: Explainable AI with decision traces
 * Records and visualizes reasoning process
 */

import { logger } from '../utils/logger';
import * as fs from 'fs/promises';
import * as path from 'path';

export interface TraceStep {
  id: string;
  timestamp: string;
  agent: string;
  action: string;
  input: any;
  output: any;
  reasoning: string;
  confidence: number;
  duration: number;
  children?: TraceStep[];
}

export interface ReasoningTrace {
  id: string;
  objective: string;
  startTime: string;
  endTime?: string;
  steps: TraceStep[];
  finalResult?: any;
  totalDuration?: number;
  successRate?: number;
}

export class ReasoningTracer {
  private traces: Map<string, ReasoningTrace> = new Map();
  private currentTrace: ReasoningTrace | null = null;
  private storePath: string;

  constructor(storePath: string = './data/traces') {
    this.storePath = storePath;
    this.initializeStorage();
  }

  /**
   * Initialize storage
   */
  private async initializeStorage(): Promise<void> {
    try {
      await fs.mkdir(this.storePath, { recursive: true });
    } catch (error) {
      logger.error('ReasoningTracer: Failed to initialize storage', { error });
    }
  }

  /**
   * Start a new trace
   */
  startTrace(objective: string): string {
    const traceId = `trace_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

    const trace: ReasoningTrace = {
      id: traceId,
      objective,
      startTime: new Date().toISOString(),
      steps: [],
    };

    this.traces.set(traceId, trace);
    this.currentTrace = trace;

    logger.info('ReasoningTracer: Trace started', { traceId, objective });

    return traceId;
  }

  /**
   * Add a step to the current trace
   */
  addStep(
    agent: string,
    action: string,
    input: any,
    output: any,
    reasoning: string,
    confidence: number = 0.8,
    duration: number = 0
  ): string {
    if (!this.currentTrace) {
      logger.warn('ReasoningTracer: No active trace');
      return '';
    }

    const stepId = `step_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

    const step: TraceStep = {
      id: stepId,
      timestamp: new Date().toISOString(),
      agent,
      action,
      input,
      output,
      reasoning,
      confidence,
      duration,
    };

    this.currentTrace.steps.push(step);

    logger.debug('ReasoningTracer: Step added', { stepId, agent, action });

    return stepId;
  }

  /**
   * End the current trace
   */
  async endTrace(finalResult?: any): Promise<ReasoningTrace | null> {
    if (!this.currentTrace) {
      logger.warn('ReasoningTracer: No active trace to end');
      return null;
    }

    const trace = this.currentTrace;
    trace.endTime = new Date().toISOString();
    trace.finalResult = finalResult;

    const startTime = new Date(trace.startTime).getTime();
    const endTime = new Date(trace.endTime).getTime();
    trace.totalDuration = endTime - startTime;

    const successfulSteps = trace.steps.filter((s) => s.confidence > 0.7).length;
    trace.successRate = (successfulSteps / trace.steps.length) * 100;

    await this.saveTrace(trace);

    logger.info('ReasoningTracer: Trace ended', {
      traceId: trace.id,
      duration: trace.totalDuration,
      steps: trace.steps.length,
    });

    this.currentTrace = null;

    return trace;
  }

  /**
   * Get a trace by ID
   */
  async getTrace(traceId: string): Promise<ReasoningTrace | null> {
    if (this.traces.has(traceId)) {
      return this.traces.get(traceId) || null;
    }

    try {
      const filePath = path.join(this.storePath, `${traceId}.json`);
      const data = await fs.readFile(filePath, 'utf-8');
      return JSON.parse(data);
    } catch {
      return null;
    }
  }

  /**
   * List all traces
   */
  async listTraces(limit: number = 50): Promise<ReasoningTrace[]> {
    const traces: ReasoningTrace[] = [];

    try {
      const files = await fs.readdir(this.storePath);

      for (const file of files.slice(-limit)) {
        if (file.endsWith('.json')) {
          const filePath = path.join(this.storePath, file);
          const data = await fs.readFile(filePath, 'utf-8');
          traces.push(JSON.parse(data));
        }
      }
    } catch (error) {
      logger.error('ReasoningTracer: Failed to list traces', { error });
    }

    return traces;
  }

  /**
   * Generate trace visualization
   */
  generateVisualization(trace: ReasoningTrace): string {
    let visualization = `# Reasoning Trace: ${trace.objective}\n\n`;
    visualization += `**Duration:** ${trace.totalDuration}ms\n`;
    visualization += `**Success Rate:** ${trace.successRate?.toFixed(1)}%\n\n`;

    visualization += '## Steps\n\n';

    for (const step of trace.steps) {
      visualization += `### ${step.agent}: ${step.action}\n`;
      visualization += `- **Confidence:** ${(step.confidence * 100).toFixed(1)}%\n`;
      visualization += `- **Duration:** ${step.duration}ms\n`;
      visualization += `- **Reasoning:** ${step.reasoning}\n`;
      visualization += `- **Input:** \`${JSON.stringify(step.input).substring(0, 100)}\`\n`;
      visualization += `- **Output:** \`${JSON.stringify(step.output).substring(0, 100)}\`\n\n`;
    }

    return visualization;
  }

  /**
   * Analyze trace for patterns
   */
  analyzeTrace(trace: ReasoningTrace): {
    averageConfidence: number;
    bottlenecks: TraceStep[];
    successfulAgents: string[];
    failedAgents: string[];
  } {
    const averageConfidence =
      trace.steps.reduce((sum, s) => sum + s.confidence, 0) / trace.steps.length;

    const bottlenecks = trace.steps
      .filter((s) => s.duration > 1000)
      .sort((a, b) => b.duration - a.duration);

    const agentConfidence: Record<string, number[]> = {};

    for (const step of trace.steps) {
      if (!agentConfidence[step.agent]) {
        agentConfidence[step.agent] = [];
      }
      agentConfidence[step.agent].push(step.confidence);
    }

    const successfulAgents = Object.entries(agentConfidence)
      .filter(([_, confidences]) => confidences.reduce((a, b) => a + b) / confidences.length > 0.7)
      .map(([agent]) => agent);

    const failedAgents = Object.entries(agentConfidence)
      .filter(([_, confidences]) => confidences.reduce((a, b) => a + b) / confidences.length <= 0.7)
      .map(([agent]) => agent);

    return {
      averageConfidence,
      bottlenecks,
      successfulAgents,
      failedAgents,
    };
  }

  /**
   * Save trace to disk
   */
  private async saveTrace(trace: ReasoningTrace): Promise<void> {
    try {
      const filePath = path.join(this.storePath, `${trace.id}.json`);
      await fs.writeFile(filePath, JSON.stringify(trace, null, 2));
    } catch (error) {
      logger.error('ReasoningTracer: Failed to save trace', { error });
    }
  }
}

export const reasoningTracer = new ReasoningTracer();

