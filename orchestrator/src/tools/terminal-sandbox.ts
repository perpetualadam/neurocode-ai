/**
 * Terminal Sandbox Tool for NeuroCode AI
 * Phase 2: Safe command execution with Docker isolation
 * Phase 1 fallback: Local execution with whitelisting
 */

import { execSync, spawn } from 'child_process';
import { logger } from '../utils/logger';

export interface SandboxOptions {
  command: string;
  cwd?: string;
  timeout?: number;
  useDocker?: boolean;
  dockerImage?: string;
}

export interface SandboxResult {
  stdout: string;
  stderr: string;
  exitCode: number;
  duration: number;
  success: boolean;
}

export class TerminalSandbox {
  private whitelistedCommands = [
    'echo',
    'ls',
    'pwd',
    'cat',
    'npm',
    'node',
    'python',
    'python3',
    'git',
    'curl',
    'wget',
    'grep',
    'find',
    'mkdir',
    'touch',
    'rm',
    'cp',
    'mv',
  ];

  private dockerAvailable: boolean = false;

  constructor() {
    this.checkDockerAvailability();
  }

  /**
   * Check if Docker is available
   */
  private checkDockerAvailability(): void {
    try {
      execSync('docker --version', { stdio: 'ignore' });
      this.dockerAvailable = true;
      logger.info('TerminalSandbox: Docker is available');
    } catch {
      logger.warn('TerminalSandbox: Docker not available, using local execution');
      this.dockerAvailable = false;
    }
  }

  /**
   * Execute a command in sandbox
   */
  async execute(options: SandboxOptions): Promise<SandboxResult> {
    const startTime = Date.now();
    logger.info('TerminalSandbox: Executing command', { command: options.command });

    // Validate command
    const cmdName = options.command.split(' ')[0];
    if (!this.whitelistedCommands.includes(cmdName)) {
      return {
        stdout: '',
        stderr: `Command '${cmdName}' is not whitelisted`,
        exitCode: 1,
        duration: 0,
        success: false,
      };
    }

    try {
      if (options.useDocker && this.dockerAvailable) {
        return await this.executeInDocker(options, startTime);
      } else {
        return await this.executeLocal(options, startTime);
      }
    } catch (error: any) {
      const duration = Date.now() - startTime;
      logger.error('TerminalSandbox: Execution error', { error: error.message });

      return {
        stdout: '',
        stderr: error.message,
        exitCode: 1,
        duration,
        success: false,
      };
    }
  }

  /**
   * Execute command locally (Phase 1)
   */
  private async executeLocal(options: SandboxOptions, startTime: number): Promise<SandboxResult> {
    return new Promise((resolve) => {
      try {
        const stdout = execSync(options.command, {
          cwd: options.cwd || process.cwd(),
          encoding: 'utf-8',
          maxBuffer: 10 * 1024 * 1024,
          timeout: options.timeout || 30000,
        });

        const duration = Date.now() - startTime;

        resolve({
          stdout,
          stderr: '',
          exitCode: 0,
          duration,
          success: true,
        });
      } catch (error: any) {
        const duration = Date.now() - startTime;

        resolve({
          stdout: error.stdout || '',
          stderr: error.stderr || error.message,
          exitCode: error.status || 1,
          duration,
          success: false,
        });
      }
    });
  }

  /**
   * Execute command in Docker (Phase 2)
   */
  private async executeInDocker(options: SandboxOptions, startTime: number): Promise<SandboxResult> {
    return new Promise((resolve) => {
      const dockerImage = options.dockerImage || 'node:18-alpine';
      const dockerCmd = `docker run --rm -w /app -v ${process.cwd()}:/app ${dockerImage} ${options.command}`;

      try {
        const stdout = execSync(dockerCmd, {
          encoding: 'utf-8',
          maxBuffer: 10 * 1024 * 1024,
          timeout: options.timeout || 60000,
        });

        const duration = Date.now() - startTime;

        resolve({
          stdout,
          stderr: '',
          exitCode: 0,
          duration,
          success: true,
        });
      } catch (error: any) {
        const duration = Date.now() - startTime;

        resolve({
          stdout: error.stdout || '',
          stderr: error.stderr || error.message,
          exitCode: error.status || 1,
          duration,
          success: false,
        });
      }
    });
  }

  /**
   * Execute with streaming output
   */
  async executeStream(
    options: SandboxOptions,
    onData: (data: string) => void
  ): Promise<SandboxResult> {
    const startTime = Date.now();
    logger.info('TerminalSandbox: Executing with streaming', { command: options.command });

    return new Promise((resolve) => {
      const [cmd, ...args] = options.command.split(' ');

      const process = spawn(cmd, args, {
        cwd: options.cwd || process.cwd(),
        stdio: ['pipe', 'pipe', 'pipe'],
      });

      let stdout = '';
      let stderr = '';

      process.stdout.on('data', (data) => {
        const chunk = data.toString();
        stdout += chunk;
        onData(chunk);
      });

      process.stderr.on('data', (data) => {
        const chunk = data.toString();
        stderr += chunk;
        onData(chunk);
      });

      process.on('close', (code) => {
        const duration = Date.now() - startTime;

        resolve({
          stdout,
          stderr,
          exitCode: code || 0,
          duration,
          success: code === 0,
        });
      });

      process.on('error', (error) => {
        const duration = Date.now() - startTime;

        resolve({
          stdout,
          stderr: error.message,
          exitCode: 1,
          duration,
          success: false,
        });
      });

      // Timeout handling
      if (options.timeout) {
        setTimeout(() => {
          process.kill();
        }, options.timeout);
      }
    });
  }

  /**
   * Get whitelisted commands
   */
  getWhitelistedCommands(): string[] {
    return this.whitelistedCommands;
  }

  /**
   * Add command to whitelist
   */
  addWhitelistedCommand(command: string): void {
    if (!this.whitelistedCommands.includes(command)) {
      this.whitelistedCommands.push(command);
      logger.info('TerminalSandbox: Command whitelisted', { command });
    }
  }

  /**
   * Check if command is whitelisted
   */
  isCommandWhitelisted(command: string): boolean {
    const cmdName = command.split(' ')[0];
    return this.whitelistedCommands.includes(cmdName);
  }
}

export const terminalSandbox = new TerminalSandbox();

