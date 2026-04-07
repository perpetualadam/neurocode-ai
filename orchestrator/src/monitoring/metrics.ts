/**
 * Prometheus Metrics for NeuroCode AI Orchestrator
 * Tracks HTTP requests, agent execution, and LLM API calls
 */

import { Request, Response, NextFunction } from 'express';
import { logger } from '../utils/logger';

/**
 * Metrics storage (in-memory for now, can be replaced with Prometheus client)
 */
export class MetricsCollector {
  private httpRequestsTotal: Map<string, number> = new Map();
  private httpRequestDurations: number[] = [];
  private agentExecutionDurations: Map<string, number[]> = new Map();
  private llmApiCallsTotal: Map<string, number> = new Map();
  private llmApiErrorsTotal: Map<string, number> = new Map();
  private activeOrchestrations: number = 0;

  /**
   * Record HTTP request
   */
  recordHttpRequest(method: string, path: string, statusCode: number, duration: number): void {
    const key = `${method} ${path} ${statusCode}`;
    this.httpRequestsTotal.set(key, (this.httpRequestsTotal.get(key) || 0) + 1);
    this.httpRequestDurations.push(duration);

    // Keep only last 1000 durations for memory efficiency
    if (this.httpRequestDurations.length > 1000) {
      this.httpRequestDurations.shift();
    }
  }

  /**
   * Record agent execution
   */
  recordAgentExecution(agentName: string, duration: number): void {
    if (!this.agentExecutionDurations.has(agentName)) {
      this.agentExecutionDurations.set(agentName, []);
    }
    const durations = this.agentExecutionDurations.get(agentName)!;
    durations.push(duration);

    // Keep only last 100 durations per agent
    if (durations.length > 100) {
      durations.shift();
    }
  }

  /**
   * Record LLM API call
   */
  recordLLMApiCall(provider: string): void {
    const key = `${provider}_total`;
    this.llmApiCallsTotal.set(key, (this.llmApiCallsTotal.get(key) || 0) + 1);
  }

  /**
   * Record LLM API error
   */
  recordLLMApiError(provider: string): void {
    const key = `${provider}_errors`;
    this.llmApiErrorsTotal.set(key, (this.llmApiErrorsTotal.get(key) || 0) + 1);
  }

  /**
   * Increment active orchestrations
   */
  incrementActiveOrchestrations(): void {
    this.activeOrchestrations++;
  }

  /**
   * Decrement active orchestrations
   */
  decrementActiveOrchestrations(): void {
    this.activeOrchestrations = Math.max(0, this.activeOrchestrations - 1);
  }

  /**
   * Get metrics in Prometheus format
   */
  getMetricsPrometheus(): string {
    let output = '';

    // HTTP Requests Total
    output += '# HELP http_requests_total Total HTTP requests\n';
    output += '# TYPE http_requests_total counter\n';
    for (const [key, value] of this.httpRequestsTotal.entries()) {
      const [method, path, status] = key.split(' ');
      output += `http_requests_total{method="${method}",path="${path}",status="${status}"} ${value}\n`;
    }

    // HTTP Request Duration
    if (this.httpRequestDurations.length > 0) {
      output += '# HELP http_request_duration_seconds HTTP request duration in seconds\n';
      output += '# TYPE http_request_duration_seconds histogram\n';
      const sorted = [...this.httpRequestDurations].sort((a, b) => a - b);
      const p50 = sorted[Math.floor(sorted.length * 0.5)];
      const p95 = sorted[Math.floor(sorted.length * 0.95)];
      const p99 = sorted[Math.floor(sorted.length * 0.99)];
      const sum = sorted.reduce((a, b) => a + b, 0);
      output += `http_request_duration_seconds_bucket{le="0.1"} ${sorted.filter((d) => d <= 0.1).length}\n`;
      output += `http_request_duration_seconds_bucket{le="0.5"} ${sorted.filter((d) => d <= 0.5).length}\n`;
      output += `http_request_duration_seconds_bucket{le="1.0"} ${sorted.filter((d) => d <= 1.0).length}\n`;
      output += `http_request_duration_seconds_bucket{le="+Inf"} ${sorted.length}\n`;
      output += `http_request_duration_seconds_sum ${sum}\n`;
      output += `http_request_duration_seconds_count ${sorted.length}\n`;
    }

    // Agent Execution Duration
    output += '# HELP agent_execution_duration_seconds Agent execution duration in seconds\n';
    output += '# TYPE agent_execution_duration_seconds histogram\n';
    for (const [agent, durations] of this.agentExecutionDurations.entries()) {
      if (durations.length > 0) {
        const sorted = [...durations].sort((a, b) => a - b);
        const sum = sorted.reduce((a, b) => a + b, 0);
        output += `agent_execution_duration_seconds_bucket{agent="${agent}",le="1.0"} ${sorted.filter((d) => d <= 1.0).length}\n`;
        output += `agent_execution_duration_seconds_bucket{agent="${agent}",le="5.0"} ${sorted.filter((d) => d <= 5.0).length}\n`;
        output += `agent_execution_duration_seconds_bucket{agent="${agent}",le="+Inf"} ${sorted.length}\n`;
        output += `agent_execution_duration_seconds_sum{agent="${agent}"} ${sum}\n`;
        output += `agent_execution_duration_seconds_count{agent="${agent}"} ${sorted.length}\n`;
      }
    }

    // LLM API Calls Total
    output += '# HELP llm_api_calls_total Total LLM API calls\n';
    output += '# TYPE llm_api_calls_total counter\n';
    for (const [key, value] of this.llmApiCallsTotal.entries()) {
      const provider = key.replace('_total', '');
      output += `llm_api_calls_total{provider="${provider}"} ${value}\n`;
    }

    // LLM API Errors Total
    output += '# HELP llm_api_errors_total Total LLM API errors\n';
    output += '# TYPE llm_api_errors_total counter\n';
    for (const [key, value] of this.llmApiErrorsTotal.entries()) {
      const provider = key.replace('_errors', '');
      output += `llm_api_errors_total{provider="${provider}"} ${value}\n`;
    }

    // Active Orchestrations
    output += '# HELP active_orchestrations Number of active orchestrations\n';
    output += '# TYPE active_orchestrations gauge\n';
    output += `active_orchestrations ${this.activeOrchestrations}\n`;

    return output;
  }

  /**
   * Get metrics as JSON
   */
  getMetricsJSON(): Record<string, any> {
    return {
      httpRequests: Object.fromEntries(this.httpRequestsTotal),
      httpRequestDurations: {
        count: this.httpRequestDurations.length,
        avg: this.httpRequestDurations.length > 0 ? this.httpRequestDurations.reduce((a, b) => a + b, 0) / this.httpRequestDurations.length : 0,
        min: this.httpRequestDurations.length > 0 ? Math.min(...this.httpRequestDurations) : 0,
        max: this.httpRequestDurations.length > 0 ? Math.max(...this.httpRequestDurations) : 0,
      },
      agentExecutions: Object.fromEntries(
        Array.from(this.agentExecutionDurations.entries()).map(([agent, durations]) => [
          agent,
          {
            count: durations.length,
            avg: durations.length > 0 ? durations.reduce((a, b) => a + b, 0) / durations.length : 0,
            min: durations.length > 0 ? Math.min(...durations) : 0,
            max: durations.length > 0 ? Math.max(...durations) : 0,
          },
        ])
      ),
      llmApiCalls: Object.fromEntries(this.llmApiCallsTotal),
      llmApiErrors: Object.fromEntries(this.llmApiErrorsTotal),
      activeOrchestrations: this.activeOrchestrations,
    };
  }

  /**
   * Reset all metrics
   */
  reset(): void {
    this.httpRequestsTotal.clear();
    this.httpRequestDurations = [];
    this.agentExecutionDurations.clear();
    this.llmApiCallsTotal.clear();
    this.llmApiErrorsTotal.clear();
    this.activeOrchestrations = 0;
  }
}

// Global metrics instance
export const metricsCollector = new MetricsCollector();

/**
 * Express middleware to track HTTP requests
 */
export function metricsMiddleware(req: Request, res: Response, next: NextFunction): void {
  const startTime = Date.now();

  // Wrap res.json to capture status code
  const originalJson = res.json.bind(res);
  res.json = function (data: any) {
    const duration = (Date.now() - startTime) / 1000; // Convert to seconds
    metricsCollector.recordHttpRequest(req.method, req.path, res.statusCode, duration);
    return originalJson(data);
  };

  // Wrap res.send to capture status code
  const originalSend = res.send.bind(res);
  res.send = function (data: any) {
    const duration = (Date.now() - startTime) / 1000; // Convert to seconds
    metricsCollector.recordHttpRequest(req.method, req.path, res.statusCode, duration);
    return originalSend(data);
  };

  next();
}

