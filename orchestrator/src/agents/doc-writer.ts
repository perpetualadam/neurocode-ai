/**
 * Doc Writer Agent
 * Phase 2: Generates documentation, comments, and README files
 */

import { AgentState, OrchestratorResponse } from '../types';
import { openaiLLM } from '../llm/openai-llm';
import { logger } from '../utils/logger';
import { v4 as uuidv4 } from 'uuid';

export class DocWriterAgent {
  private id: string = uuidv4();
  private name: 'doc-writer' = 'doc-writer';
  private status: AgentState['status'] = 'idle';

  /**
   * Generate documentation for code
   */
  async generateDocumentation(code: string, context: string = ''): Promise<OrchestratorResponse> {
    logger.info('DocWriter: Generating documentation');

    this.status = 'thinking';

    try {
      const prompt = `Generate comprehensive documentation for the following code:

\`\`\`
${code}
\`\`\`

Context: ${context}

Include:
1. Function/class description
2. Parameters and return types
3. Usage examples
4. Edge cases and error handling
5. Performance considerations`;

      const response = await openaiLLM.generateResponse(prompt);

      logger.info('DocWriter: Documentation generated');

      this.status = 'complete';

      return {
        response: 'Documentation generated successfully',
        agentStates: [
          {
            id: this.id,
            name: this.name,
            status: this.status,
            currentTask: 'documentation-generation',
            output: response.response,
          },
        ],
      };
    } catch (error) {
      logger.error('DocWriter: Error generating documentation', { error });
      this.status = 'idle';

      return {
        response: 'Error generating documentation',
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
   * Generate JSDoc comments
   */
  async generateJSDoc(code: string): Promise<OrchestratorResponse> {
    logger.info('DocWriter: Generating JSDoc comments');

    this.status = 'thinking';

    try {
      const prompt = `Generate JSDoc comments for the following code:

\`\`\`
${code}
\`\`\`

Include:
1. @description
2. @param with types
3. @returns with type
4. @throws if applicable
5. @example if helpful`;

      const response = await openaiLLM.generateResponse(prompt);

      this.status = 'complete';

      return {
        response: 'JSDoc comments generated',
        agentStates: [
          {
            id: this.id,
            name: this.name,
            status: this.status,
            currentTask: 'jsdoc-generation',
            output: response.response,
          },
        ],
      };
    } catch (error) {
      logger.error('DocWriter: Error generating JSDoc', { error });
      this.status = 'idle';

      return {
        response: 'Error generating JSDoc',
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
   * Generate README content
   */
  async generateREADME(projectName: string, description: string, features: string[]): Promise<OrchestratorResponse> {
    logger.info('DocWriter: Generating README');

    this.status = 'thinking';

    try {
      const prompt = `Generate a comprehensive README.md for a project with the following details:

Project Name: ${projectName}
Description: ${description}
Features:
${features.map((f) => `- ${f}`).join('\n')}

Include:
1. Project overview
2. Features list
3. Installation instructions
4. Usage examples
5. API documentation
6. Contributing guidelines
7. License information`;

      const response = await openaiLLM.generateResponse(prompt);

      this.status = 'complete';

      return {
        response: 'README generated successfully',
        agentStates: [
          {
            id: this.id,
            name: this.name,
            status: this.status,
            currentTask: 'readme-generation',
            output: response.response,
          },
        ],
      };
    } catch (error) {
      logger.error('DocWriter: Error generating README', { error });
      this.status = 'idle';

      return {
        response: 'Error generating README',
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
   * Generate API documentation
   */
  async generateAPIDoc(endpoints: Array<{ method: string; path: string; description: string }>): Promise<OrchestratorResponse> {
    logger.info('DocWriter: Generating API documentation');

    this.status = 'thinking';

    try {
      const endpointsList = endpoints
        .map((e) => `${e.method} ${e.path} - ${e.description}`)
        .join('\n');

      const prompt = `Generate comprehensive API documentation for the following endpoints:

${endpointsList}

Include:
1. Endpoint descriptions
2. Request/response examples
3. Error codes and handling
4. Authentication requirements
5. Rate limiting information
6. Curl examples`;

      const response = await openaiLLM.generateResponse(prompt);

      this.status = 'complete';

      return {
        response: 'API documentation generated',
        agentStates: [
          {
            id: this.id,
            name: this.name,
            status: this.status,
            currentTask: 'api-doc-generation',
            output: response.response,
          },
        ],
      };
    } catch (error) {
      logger.error('DocWriter: Error generating API doc', { error });
      this.status = 'idle';

      return {
        response: 'Error generating API documentation',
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

export const docWriterAgent = new DocWriterAgent();

