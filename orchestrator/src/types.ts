/**
 * Type definitions for NeuroCode AI Orchestrator
 */

export interface ToolCall {
  name: string;
  args: Record<string, any>;
}

export interface ToolResult {
  success: boolean;
  data?: any;
  error?: string;
}

export interface Message {
  role: 'user' | 'assistant' | 'system';
  content: string;
}

export interface AgentState {
  id: string;
  name: 'planner' | 'coder' | 'reviewer' | 'doc-writer';
  status: 'idle' | 'thinking' | 'executing' | 'complete';
  currentTask?: string;
  output?: string;
}

export interface OrchestratorRequest {
  prompt: string;
  context?: Message[];
  repoPath?: string;
}

export interface OrchestratorResponse {
  response: string;
  toolCalls?: ToolCall[];
  agentStates?: AgentState[];
  reasoning?: string;
}

export interface FileOperation {
  action: 'read' | 'write' | 'delete';
  path: string;
  content?: string;
}

export interface CommandExecution {
  command: string;
  cwd?: string;
  timeout?: number;
}

export interface CommandResult {
  stdout: string;
  stderr: string;
  exitCode: number;
}

export interface VectorSearchQuery {
  query: string;
  topK?: number;
  threshold?: number;
}

export interface VectorSearchResult {
  id: string;
  content: string;
  score: number;
  metadata?: Record<string, any>;
}

