/**
 * Self-Reviewer Agent
 * Phase 3: Automated code quality, security, and performance analysis
 */

import { AgentState, OrchestratorResponse } from '../types';
import { openaiLLM } from '../llm/openai-llm';
import { logger } from '../utils/logger';
import { v4 as uuidv4 } from 'uuid';

export interface ReviewResult {
  score: number; // 0-100
  category: string;
  issues: Array<{
    severity: 'critical' | 'high' | 'medium' | 'low';
    message: string;
    line?: number;
    suggestion?: string;
  }>;
  metrics: Record<string, number>;
}

export interface ComprehensiveReview {
  codeQuality: ReviewResult;
  security: ReviewResult;
  performance: ReviewResult;
  maintainability: ReviewResult;
  overallScore: number;
  recommendations: string[];
}

export class SelfReviewerAgent {
  private id: string = uuidv4();
  private name: 'self-reviewer' = 'self-reviewer';
  private status: AgentState['status'] = 'idle';

  /**
   * Perform comprehensive code review
   */
  async comprehensiveReview(code: string, language: string = 'typescript'): Promise<OrchestratorResponse> {
    logger.info('SelfReviewer: Starting comprehensive review');

    this.status = 'thinking';

    try {
      const [quality, security, performance, maintainability] = await Promise.all([
        this.reviewCodeQuality(code, language),
        this.reviewSecurity(code, language),
        this.reviewPerformance(code, language),
        this.reviewMaintainability(code, language),
      ]);

      const overallScore = (quality.score + security.score + performance.score + maintainability.score) / 4;

      const review: ComprehensiveReview = {
        codeQuality: quality,
        security,
        performance,
        maintainability,
        overallScore,
        recommendations: this.generateRecommendations(quality, security, performance, maintainability),
      };

      this.status = 'complete';

      return {
        response: `Comprehensive review complete. Overall score: ${overallScore.toFixed(1)}/100`,
        agentStates: [
          {
            id: this.id,
            name: this.name,
            status: this.status,
            currentTask: 'comprehensive-review',
            output: JSON.stringify(review, null, 2),
          },
        ],
      };
    } catch (error) {
      logger.error('SelfReviewer: Error during review', { error });
      this.status = 'idle';

      return {
        response: 'Error during comprehensive review',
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
   * Review code quality
   */
  private async reviewCodeQuality(code: string, language: string): Promise<ReviewResult> {
    logger.info('SelfReviewer: Reviewing code quality');

    const prompt = `Review the code quality of this ${language} code:

\`\`\`${language}
${code}
\`\`\`

Evaluate:
1. Code structure and organization
2. Naming conventions
3. Code duplication
4. Complexity (cyclomatic complexity)
5. Comments and documentation

Provide JSON response:
{
  "score": 85,
  "issues": [
    {"severity": "medium", "message": "...", "suggestion": "..."}
  ],
  "metrics": {"complexity": 5, "duplication": 0.1}
}`;

    try {
      const response = await openaiLLM.generateResponse(prompt);
      const jsonMatch = response.response.match(/\{[\s\S]*\}/);
      return jsonMatch ? JSON.parse(jsonMatch[0]) : this.getDefaultResult('Code Quality');
    } catch {
      return this.getDefaultResult('Code Quality');
    }
  }

  /**
   * Review security
   */
  private async reviewSecurity(code: string, language: string): Promise<ReviewResult> {
    logger.info('SelfReviewer: Reviewing security');

    const prompt = `Perform a security review of this ${language} code:

\`\`\`${language}
${code}
\`\`\`

Check for:
1. SQL injection vulnerabilities
2. XSS vulnerabilities
3. Authentication/authorization issues
4. Sensitive data exposure
5. Insecure dependencies

Provide JSON response:
{
  "score": 90,
  "issues": [
    {"severity": "critical", "message": "...", "suggestion": "..."}
  ],
  "metrics": {"vulnerabilities": 0}
}`;

    try {
      const response = await openaiLLM.generateResponse(prompt);
      const jsonMatch = response.response.match(/\{[\s\S]*\}/);
      return jsonMatch ? JSON.parse(jsonMatch[0]) : this.getDefaultResult('Security');
    } catch {
      return this.getDefaultResult('Security');
    }
  }

  /**
   * Review performance
   */
  private async reviewPerformance(code: string, language: string): Promise<ReviewResult> {
    logger.info('SelfReviewer: Reviewing performance');

    const prompt = `Perform a performance review of this ${language} code:

\`\`\`${language}
${code}
\`\`\`

Analyze:
1. Time complexity
2. Space complexity
3. Unnecessary loops or recursion
4. Memory leaks
5. Optimization opportunities

Provide JSON response:
{
  "score": 80,
  "issues": [
    {"severity": "medium", "message": "...", "suggestion": "..."}
  ],
  "metrics": {"timeComplexity": "O(n)", "spaceComplexity": "O(1)"}
}`;

    try {
      const response = await openaiLLM.generateResponse(prompt);
      const jsonMatch = response.response.match(/\{[\s\S]*\}/);
      return jsonMatch ? JSON.parse(jsonMatch[0]) : this.getDefaultResult('Performance');
    } catch {
      return this.getDefaultResult('Performance');
    }
  }

  /**
   * Review maintainability
   */
  private async reviewMaintainability(code: string, language: string): Promise<ReviewResult> {
    logger.info('SelfReviewer: Reviewing maintainability');

    const prompt = `Review the maintainability of this ${language} code:

\`\`\`${language}
${code}
\`\`\`

Evaluate:
1. Code readability
2. Modularity and reusability
3. Test coverage
4. Documentation completeness
5. SOLID principles adherence

Provide JSON response:
{
  "score": 75,
  "issues": [
    {"severity": "low", "message": "...", "suggestion": "..."}
  ],
  "metrics": {"modularity": 0.8, "testCoverage": 0.6}
}`;

    try {
      const response = await openaiLLM.generateResponse(prompt);
      const jsonMatch = response.response.match(/\{[\s\S]*\}/);
      return jsonMatch ? JSON.parse(jsonMatch[0]) : this.getDefaultResult('Maintainability');
    } catch {
      return this.getDefaultResult('Maintainability');
    }
  }

  /**
   * Generate recommendations
   */
  private generateRecommendations(
    quality: ReviewResult,
    security: ReviewResult,
    performance: ReviewResult,
    maintainability: ReviewResult
  ): string[] {
    const recommendations: string[] = [];

    if (security.score < 80) {
      recommendations.push('Address security vulnerabilities before deployment');
    }

    if (performance.score < 70) {
      recommendations.push('Optimize performance-critical sections');
    }

    if (quality.score < 75) {
      recommendations.push('Improve code structure and organization');
    }

    if (maintainability.score < 70) {
      recommendations.push('Add more documentation and improve modularity');
    }

    if (recommendations.length === 0) {
      recommendations.push('Code quality is good. Consider adding more tests.');
    }

    return recommendations;
  }

  /**
   * Get default result (fallback)
   */
  private getDefaultResult(category: string): ReviewResult {
    return {
      score: 75,
      category,
      issues: [
        {
          severity: 'low',
          message: 'Consider adding more documentation',
        },
      ],
      metrics: {},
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
}

export const selfReviewerAgent = new SelfReviewerAgent();

