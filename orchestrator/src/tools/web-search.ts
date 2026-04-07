/**
 * Web Search Tool for NeuroCode AI
 * Phase 2: Fetch and summarize web results
 * Uses Google Custom Search API or mock results
 */

import axios from 'axios';
import { logger } from '../utils/logger';

export interface SearchResult {
  title: string;
  url: string;
  snippet: string;
  source: string;
}

export interface WebSearchResponse {
  query: string;
  results: SearchResult[];
  count: number;
  executionTime: number;
}

export class WebSearchTool {
  private apiKey: string;
  private searchEngineId: string;

  constructor(apiKey?: string, searchEngineId?: string) {
    this.apiKey = apiKey || process.env.GOOGLE_API_KEY || '';
    this.searchEngineId = searchEngineId || process.env.GOOGLE_SEARCH_ENGINE_ID || '';

    if (!this.apiKey || !this.searchEngineId) {
      logger.warn('Google Custom Search credentials not found. Using mock results.');
    }
  }

  /**
   * Search the web
   */
  async search(query: string, numResults: number = 5): Promise<WebSearchResponse> {
    const startTime = Date.now();
    logger.info('WebSearch: Searching', { query, numResults });

    if (!this.apiKey || !this.searchEngineId) {
      return this.getMockResults(query, numResults);
    }

    try {
      const response = await axios.get('https://www.googleapis.com/customsearch/v1', {
        params: {
          q: query,
          key: this.apiKey,
          cx: this.searchEngineId,
          num: Math.min(numResults, 10),
        },
      });

      const results: SearchResult[] = (response.data.items || []).map((item: any) => ({
        title: item.title,
        url: item.link,
        snippet: item.snippet,
        source: new URL(item.link).hostname,
      }));

      const executionTime = Date.now() - startTime;

      logger.info('WebSearch: Results found', { count: results.length, time: executionTime });

      return {
        query,
        results,
        count: results.length,
        executionTime,
      };
    } catch (error) {
      logger.error('WebSearch: Error', { error });
      return this.getMockResults(query, numResults);
    }
  }

  /**
   * Search for documentation
   */
  async searchDocs(query: string, docSite: string = 'site:docs.example.com'): Promise<WebSearchResponse> {
    const fullQuery = `${query} ${docSite}`;
    return this.search(fullQuery, 5);
  }

  /**
   * Search for tutorials
   */
  async searchTutorials(topic: string): Promise<WebSearchResponse> {
    const query = `${topic} tutorial`;
    return this.search(query, 5);
  }

  /**
   * Search for Stack Overflow answers
   */
  async searchStackOverflow(question: string): Promise<WebSearchResponse> {
    const query = `${question} site:stackoverflow.com`;
    return this.search(query, 5);
  }

  /**
   * Get mock results (fallback)
   */
  private getMockResults(query: string, numResults: number): WebSearchResponse {
    const mockResults: SearchResult[] = [
      {
        title: `${query} - Official Documentation`,
        url: `https://docs.example.com/${query.replace(/\s+/g, '-')}`,
        snippet: `Learn about ${query}. This is the official documentation with examples and best practices.`,
        source: 'docs.example.com',
      },
      {
        title: `${query} Tutorial - Complete Guide`,
        url: `https://tutorial.example.com/${query.replace(/\s+/g, '-')}`,
        snippet: `A comprehensive tutorial on ${query} with step-by-step instructions and code examples.`,
        source: 'tutorial.example.com',
      },
      {
        title: `${query} - Stack Overflow`,
        url: `https://stackoverflow.com/questions/tagged/${query.replace(/\s+/g, '+')}`,
        snippet: `Questions and answers about ${query} from the Stack Overflow community.`,
        source: 'stackoverflow.com',
      },
      {
        title: `${query} Best Practices`,
        url: `https://blog.example.com/${query.replace(/\s+/g, '-')}-best-practices`,
        snippet: `Best practices and tips for working with ${query} in production environments.`,
        source: 'blog.example.com',
      },
      {
        title: `${query} API Reference`,
        url: `https://api.example.com/reference/${query.replace(/\s+/g, '-')}`,
        snippet: `Complete API reference for ${query} with all available methods and parameters.`,
        source: 'api.example.com',
      },
    ];

    return {
      query,
      results: mockResults.slice(0, numResults),
      count: Math.min(numResults, mockResults.length),
      executionTime: 100,
    };
  }

  /**
   * Summarize search results
   */
  async summarizeResults(results: SearchResult[]): Promise<string> {
    const summary = results
      .map(
        (r, i) =>
          `${i + 1}. **${r.title}** (${r.source})\n   ${r.snippet}\n   URL: ${r.url}`
      )
      .join('\n\n');

    return summary;
  }
}

export const webSearchTool = new WebSearchTool();

