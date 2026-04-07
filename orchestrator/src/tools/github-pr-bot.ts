/**
 * GitHub PR Bot for NeuroCode AI
 * Phase 2: Create PRs and post comments using GitHub API
 */

import axios from 'axios';
import { logger } from '../utils/logger';

export interface PROptions {
  owner: string;
  repo: string;
  title: string;
  body: string;
  head: string; // branch name
  base: string; // target branch (usually 'main' or 'develop')
  draft?: boolean;
}

export interface PRResponse {
  number: number;
  url: string;
  htmlUrl: string;
  state: string;
  title: string;
}

export interface CommentOptions {
  owner: string;
  repo: string;
  issueNumber: number;
  body: string;
}

export class GitHubPRBot {
  private token: string;
  private baseURL: string = 'https://api.github.com';

  constructor(token?: string) {
    this.token = token || process.env.GITHUB_TOKEN || '';

    if (!this.token) {
      logger.warn('GitHub token not found. PR bot will use mock responses.');
    }
  }

  /**
   * Create a pull request
   */
  async createPR(options: PROptions): Promise<PRResponse> {
    logger.info('GitHubPRBot: Creating PR', {
      repo: `${options.owner}/${options.repo}`,
      title: options.title,
    });

    if (!this.token) {
      return this.getMockPRResponse(options);
    }

    try {
      const response = await axios.post(
        `${this.baseURL}/repos/${options.owner}/${options.repo}/pulls`,
        {
          title: options.title,
          body: options.body,
          head: options.head,
          base: options.base,
          draft: options.draft || false,
        },
        {
          headers: {
            Authorization: `Bearer ${this.token}`,
            Accept: 'application/vnd.github.v3+json',
          },
        }
      );

      const pr = response.data;
      logger.info('GitHubPRBot: PR created', { number: pr.number, url: pr.html_url });

      return {
        number: pr.number,
        url: pr.url,
        htmlUrl: pr.html_url,
        state: pr.state,
        title: pr.title,
      };
    } catch (error: any) {
      logger.error('GitHubPRBot: Error creating PR', { error: error.message });
      throw error;
    }
  }

  /**
   * Post a comment on a PR or issue
   */
  async postComment(options: CommentOptions): Promise<{ id: number; url: string }> {
    logger.info('GitHubPRBot: Posting comment', {
      repo: `${options.owner}/${options.repo}`,
      issue: options.issueNumber,
    });

    if (!this.token) {
      return this.getMockCommentResponse();
    }

    try {
      const response = await axios.post(
        `${this.baseURL}/repos/${options.owner}/${options.repo}/issues/${options.issueNumber}/comments`,
        { body: options.body },
        {
          headers: {
            Authorization: `Bearer ${this.token}`,
            Accept: 'application/vnd.github.v3+json',
          },
        }
      );

      logger.info('GitHubPRBot: Comment posted', { id: response.data.id });

      return {
        id: response.data.id,
        url: response.data.url,
      };
    } catch (error: any) {
      logger.error('GitHubPRBot: Error posting comment', { error: error.message });
      throw error;
    }
  }

  /**
   * Get PR details
   */
  async getPR(owner: string, repo: string, prNumber: number): Promise<PRResponse> {
    logger.info('GitHubPRBot: Getting PR details', { repo: `${owner}/${repo}`, pr: prNumber });

    if (!this.token) {
      return this.getMockPRResponse({ owner, repo, title: '', body: '', head: '', base: '' });
    }

    try {
      const response = await axios.get(
        `${this.baseURL}/repos/${owner}/${repo}/pulls/${prNumber}`,
        {
          headers: {
            Authorization: `Bearer ${this.token}`,
            Accept: 'application/vnd.github.v3+json',
          },
        }
      );

      const pr = response.data;
      return {
        number: pr.number,
        url: pr.url,
        htmlUrl: pr.html_url,
        state: pr.state,
        title: pr.title,
      };
    } catch (error: any) {
      logger.error('GitHubPRBot: Error getting PR', { error: error.message });
      throw error;
    }
  }

  /**
   * List PRs for a repository
   */
  async listPRs(
    owner: string,
    repo: string,
    state: 'open' | 'closed' | 'all' = 'open'
  ): Promise<PRResponse[]> {
    logger.info('GitHubPRBot: Listing PRs', { repo: `${owner}/${repo}`, state });

    if (!this.token) {
      return [this.getMockPRResponse({ owner, repo, title: '', body: '', head: '', base: '' })];
    }

    try {
      const response = await axios.get(
        `${this.baseURL}/repos/${owner}/${repo}/pulls`,
        {
          params: { state },
          headers: {
            Authorization: `Bearer ${this.token}`,
            Accept: 'application/vnd.github.v3+json',
          },
        }
      );

      return response.data.map((pr: any) => ({
        number: pr.number,
        url: pr.url,
        htmlUrl: pr.html_url,
        state: pr.state,
        title: pr.title,
      }));
    } catch (error: any) {
      logger.error('GitHubPRBot: Error listing PRs', { error: error.message });
      throw error;
    }
  }

  /**
   * Mock PR response (fallback)
   */
  private getMockPRResponse(options: PROptions): PRResponse {
    return {
      number: Math.floor(Math.random() * 1000),
      url: `https://api.github.com/repos/${options.owner}/${options.repo}/pulls/123`,
      htmlUrl: `https://github.com/${options.owner}/${options.repo}/pull/123`,
      state: 'open',
      title: options.title,
    };
  }

  /**
   * Mock comment response (fallback)
   */
  private getMockCommentResponse(): { id: number; url: string } {
    return {
      id: Math.floor(Math.random() * 1000000),
      url: 'https://api.github.com/repos/owner/repo/issues/comments/123',
    };
  }
}

export const gitHubPRBot = new GitHubPRBot();

