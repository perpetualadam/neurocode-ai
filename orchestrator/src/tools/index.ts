/**
 * Tool registry for NeuroCode AI Orchestrator
 * All tools follow a consistent JSON-callable schema
 */

import { ToolResult, FileOperation, CommandExecution, CommandResult, VectorSearchQuery, VectorSearchResult } from '../types';
import { logger } from '../utils/logger';
import * as fs from 'fs/promises';
import * as path from 'path';
import { execSync } from 'child_process';

/**
 * Read a file from the filesystem
 */
export async function readFile(filePath: string): Promise<ToolResult> {
  try {
    logger.info('Tool: read_file', { path: filePath });
    const content = await fs.readFile(filePath, 'utf-8');
    return {
      success: true,
      data: { path: filePath, content, size: content.length },
    };
  } catch (error) {
    logger.error('Tool: read_file failed', { path: filePath, error });
    return {
      success: false,
      error: `Failed to read file: ${error}`,
    };
  }
}

/**
 * Write content to a file
 */
export async function writeFile(filePath: string, content: string): Promise<ToolResult> {
  try {
    logger.info('Tool: write_file', { path: filePath });
    const dir = path.dirname(filePath);
    await fs.mkdir(dir, { recursive: true });
    await fs.writeFile(filePath, content, 'utf-8');
    return {
      success: true,
      data: { path: filePath, bytesWritten: content.length },
    };
  } catch (error) {
    logger.error('Tool: write_file failed', { path: filePath, error });
    return {
      success: false,
      error: `Failed to write file: ${error}`,
    };
  }
}

/**
 * Execute a command in the shell
 * Phase 1: Basic execution; Phase 2: Sandbox isolation
 */
export async function runCommand(command: string, cwd?: string): Promise<ToolResult> {
  try {
    logger.info('Tool: run_command', { command, cwd });

    // Whitelist basic safe commands for Phase 1
    const safeCommands = ['echo', 'ls', 'pwd', 'cat', 'npm', 'node', 'python', 'git'];
    const cmdName = command.split(' ')[0];

    if (!safeCommands.includes(cmdName)) {
      return {
        success: false,
        error: `Command '${cmdName}' is not whitelisted. Allowed: ${safeCommands.join(', ')}`,
      };
    }

    const result = execSync(command, {
      cwd: cwd || process.cwd(),
      encoding: 'utf-8',
      maxBuffer: 10 * 1024 * 1024,
    });

    return {
      success: true,
      data: { stdout: result, exitCode: 0 },
    };
  } catch (error: any) {
    logger.error('Tool: run_command failed', { command, error });
    return {
      success: false,
      error: `Command execution failed: ${error.message}`,
    };
  }
}

/**
 * Vector search in the context engine
 * Phase 1: Mock results; Phase 2: Real FAISS integration
 */
export async function vectorSearch(query: string, topK: number = 5): Promise<ToolResult> {
  try {
    logger.info('Tool: vector_search', { query, topK });

    // Mock results for Phase 1
    const mockResults: VectorSearchResult[] = [
      {
        id: '1',
        content: `Found context related to: ${query}`,
        score: 0.95,
        metadata: { file: 'src/index.ts', line: 10 },
      },
      {
        id: '2',
        content: `Additional context for: ${query}`,
        score: 0.87,
        metadata: { file: 'src/utils.ts', line: 25 },
      },
    ];

    return {
      success: true,
      data: { query, results: mockResults, count: mockResults.length },
    };
  } catch (error) {
    logger.error('Tool: vector_search failed', { query, error });
    return {
      success: false,
      error: `Vector search failed: ${error}`,
    };
  }
}

/**
 * Tool registry - maps tool names to functions
 */
export const toolRegistry = {
  read_file: readFile,
  write_file: writeFile,
  run_command: runCommand,
  vector_search: vectorSearch,
};

/**
 * Execute a tool by name with arguments
 */
export async function executeTool(toolName: string, args: Record<string, any>): Promise<ToolResult> {
  const tool = toolRegistry[toolName as keyof typeof toolRegistry];

  if (!tool) {
    logger.error('Tool not found', { toolName });
    return {
      success: false,
      error: `Tool '${toolName}' not found`,
    };
  }

  try {
    return await tool(...Object.values(args));
  } catch (error) {
    logger.error('Tool execution error', { toolName, error });
    return {
      success: false,
      error: `Tool execution failed: ${error}`,
    };
  }
}

