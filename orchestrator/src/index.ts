/**
 * NeuroCode AI - Backend Orchestrator
 * Phase 1: MVP with mock LLM and basic tool execution
 * Phase 2+: Multi-provider LLM support with factory pattern
 * Coordinates multiple agents and manages tool calls
 */

import express, { Request, Response } from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { OrchestratorRequest, OrchestratorResponse, Message } from './types';
import { getLLMProvider } from './llm/llm-factory';
import { plannerAgent } from './agents/planner';
import { coderAgent } from './agents/coder';
import { reviewerAgent } from './agents/reviewer';
import { executeTool } from './tools';
import { logger } from './utils/logger';
import { metricsMiddleware, metricsCollector } from './monitoring/metrics';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

// Initialize LLM provider
const llmProvider = getLLMProvider();

// Middleware
app.use(cors());
app.use(express.json());
app.use(metricsMiddleware);

// Health check endpoint
app.get('/health', (req: Request, res: Response) => {
  res.json({
    status: 'ok',
    service: 'orchestrator',
    llmProvider: llmProvider.getName(),
    timestamp: new Date().toISOString(),
  });
});

/**
 * Main orchestration endpoint
 * Receives a prompt and coordinates agent responses
 */
app.post('/api/orchestrate', async (req: Request, res: Response) => {
  try {
    const { prompt, context = [] } = req.body as OrchestratorRequest;

    logger.info('Orchestrator: Received request', { prompt, provider: llmProvider.getName() });

    if (!prompt) {
      return res.status(400).json({ error: 'Prompt is required' });
    }

    // Step 1: Planner analyzes the objective
    const planResponse = await plannerAgent.plan(prompt, context);

    // Step 2: Generate LLM response with tool calls using configured provider
    const llmResponse = await llmProvider.generate({
      prompt,
      context,
    });

    // Step 3: Execute any tool calls
    const toolResults: Array<{ tool: string; result: any }> = [];

    if (llmResponse.toolCalls) {
      for (const toolCall of llmResponse.toolCalls) {
        logger.info('Orchestrator: Executing tool', { tool: toolCall.name });
        const result = await executeTool(toolCall.name, toolCall.args);
        toolResults.push({ tool: toolCall.name, result });
      }
    }

    // Step 4: Compile response
    const orchestratorResponse: OrchestratorResponse = {
      response: llmResponse.response,
      toolCalls: llmResponse.toolCalls,
      agentStates: planResponse.agentStates,
      reasoning: planResponse.reasoning,
    };

    logger.info('Orchestrator: Response ready', { toolCount: toolResults.length });

    res.json(orchestratorResponse);
  } catch (error) {
    logger.error('Orchestrator: Error', { error });
    res.status(500).json({ error: 'Internal server error' });
  }
});

/**
 * Tool execution endpoint
 * Allows direct tool calls from frontend
 */
app.post('/api/execute-tool', async (req: Request, res: Response) => {
  try {
    const { toolName, args } = req.body;

    logger.info('Orchestrator: Direct tool execution', { toolName });

    if (!toolName || !args) {
      return res.status(400).json({ error: 'toolName and args are required' });
    }

    const result = await executeTool(toolName, args);

    res.json(result);
  } catch (error) {
    logger.error('Orchestrator: Tool execution error', { error });
    res.status(500).json({ error: 'Tool execution failed' });
  }
});

/**
 * Code review endpoint
 */
app.post('/api/review-code', async (req: Request, res: Response) => {
  try {
    const { code } = req.body;

    logger.info('Orchestrator: Code review requested');

    if (!code) {
      return res.status(400).json({ error: 'Code is required' });
    }

    const reviewResponse = await reviewerAgent.reviewCode(code);

    res.json(reviewResponse);
  } catch (error) {
    logger.error('Orchestrator: Review error', { error });
    res.status(500).json({ error: 'Review failed' });
  }
});

/**
 * Context search endpoint
 * Delegates to context engine
 */
app.post('/api/context-search', async (req: Request, res: Response) => {
  try {
    const { query, topK = 5 } = req.body;

    logger.info('Orchestrator: Context search', { query, topK });

    if (!query) {
      return res.status(400).json({ error: 'Query is required' });
    }

    // In Phase 2, this will call the Python context engine
    // For now, return mock results
    const mockResults = [
      { id: '1', content: `Result for: ${query}`, score: 0.95 },
      { id: '2', content: `Another result for: ${query}`, score: 0.87 },
    ];

    res.json({ query, results: mockResults, count: mockResults.length });
  } catch (error) {
    logger.error('Orchestrator: Search error', { error });
    res.status(500).json({ error: 'Search failed' });
  }
});

/**
 * Run command endpoint
 */
app.post('/api/run-command', async (req: Request, res: Response) => {
  try {
    const { command } = req.body;

    logger.info('Orchestrator: Command execution', { command });

    if (!command) {
      return res.status(400).json({ error: 'Command is required' });
    }

    const result = await executeTool('run_command', { command });

    res.json(result);
  } catch (error) {
    logger.error('Orchestrator: Command error', { error });
    res.status(500).json({ error: 'Command execution failed' });
  }
});

/**
 * LLM Provider info endpoint
 */
app.get('/api/llm-info', async (req: Request, res: Response) => {
  try {
    const available = await llmProvider.isAvailable();
    res.json({
      provider: llmProvider.getName(),
      available,
      model: process.env.LLM_MODEL || 'default',
    });
  } catch (error) {
    logger.error('Orchestrator: LLM info error', { error });
    res.status(500).json({ error: 'Failed to get LLM info' });
  }
});

/**
 * Prometheus metrics endpoint
 */
app.get('/metrics', (req: Request, res: Response) => {
  res.set('Content-Type', 'text/plain; charset=utf-8');
  res.send(metricsCollector.getMetricsPrometheus());
});

/**
 * JSON metrics endpoint
 */
app.get('/api/metrics', (req: Request, res: Response) => {
  res.json(metricsCollector.getMetricsJSON());
});

// Start server
app.listen(PORT, () => {
  logger.info(`Orchestrator running on port ${PORT}`);
  logger.info('Available endpoints:');
  logger.info('  POST /api/orchestrate - Main orchestration');
  logger.info('  POST /api/execute-tool - Direct tool execution');
  logger.info('  POST /api/review-code - Code review');
  logger.info('  POST /api/context-search - Context search');
  logger.info('  POST /api/run-command - Command execution');
  logger.info('  GET /health - Health check');
});

