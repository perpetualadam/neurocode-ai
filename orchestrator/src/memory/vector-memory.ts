/**
 * Vector Memory System for NeuroCode AI
 * Phase 3: Persistent memory with vector embeddings
 * Stores and retrieves context using semantic similarity
 */

import { logger } from '../utils/logger';
import * as fs from 'fs/promises';
import * as path from 'path';

export interface MemoryEntry {
  id: string;
  type: 'conversation' | 'code' | 'decision' | 'error' | 'success';
  content: string;
  embedding?: number[];
  metadata: {
    timestamp: string;
    tags: string[];
    relevance: number;
    source?: string;
  };
}

export interface MemoryQuery {
  query: string;
  topK?: number;
  type?: string;
  minRelevance?: number;
}

export class VectorMemory {
  private entries: MemoryEntry[] = [];
  private storePath: string;
  private maxEntries: number = 10000;

  constructor(storePath: string = './data/memory') {
    this.storePath = storePath;
    this.initializeStorage();
  }

  /**
   * Initialize storage directory
   */
  private async initializeStorage(): Promise<void> {
    try {
      await fs.mkdir(this.storePath, { recursive: true });
      await this.loadMemory();
    } catch (error) {
      logger.error('VectorMemory: Failed to initialize storage', { error });
    }
  }

  /**
   * Store a memory entry
   */
  async store(entry: Omit<MemoryEntry, 'id'>): Promise<string> {
    const id = `mem_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

    const fullEntry: MemoryEntry = {
      ...entry,
      id,
      metadata: {
        ...entry.metadata,
        timestamp: new Date().toISOString(),
      },
    };

    this.entries.push(fullEntry);

    // Maintain max entries
    if (this.entries.length > this.maxEntries) {
      this.entries = this.entries.slice(-this.maxEntries);
    }

    await this.saveMemory();
    logger.info('VectorMemory: Entry stored', { id, type: entry.type });

    return id;
  }

  /**
   * Retrieve memories by semantic similarity
   */
  async retrieve(query: MemoryQuery): Promise<MemoryEntry[]> {
    logger.info('VectorMemory: Retrieving memories', { query: query.query });

    let results = this.entries;

    // Filter by type if specified
    if (query.type) {
      results = results.filter((e) => e.type === query.type);
    }

    // Simple keyword-based retrieval (Phase 3 will use real embeddings)
    const queryTerms = query.query.toLowerCase().split(/\s+/);
    results = results
      .map((entry) => {
        const contentLower = entry.content.toLowerCase();
        const matches = queryTerms.filter((term) => contentLower.includes(term)).length;
        const score = matches / queryTerms.length;

        return {
          entry,
          score,
        };
      })
      .filter((r) => r.score >= (query.minRelevance || 0.3))
      .sort((a, b) => b.score - a.score)
      .slice(0, query.topK || 5)
      .map((r) => r.entry);

    return results;
  }

  /**
   * Get memory statistics
   */
  getStats(): {
    totalEntries: number;
    byType: Record<string, number>;
    oldestEntry: string | null;
    newestEntry: string | null;
  } {
    const byType: Record<string, number> = {};

    for (const entry of this.entries) {
      byType[entry.type] = (byType[entry.type] || 0) + 1;
    }

    return {
      totalEntries: this.entries.length,
      byType,
      oldestEntry: this.entries[0]?.metadata.timestamp || null,
      newestEntry: this.entries[this.entries.length - 1]?.metadata.timestamp || null,
    };
  }

  /**
   * Clear old memories
   */
  async clearOldMemories(daysOld: number = 30): Promise<number> {
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - daysOld);

    const initialCount = this.entries.length;

    this.entries = this.entries.filter((entry) => {
      const entryDate = new Date(entry.metadata.timestamp);
      return entryDate > cutoffDate;
    });

    const removedCount = initialCount - this.entries.length;
    await this.saveMemory();

    logger.info('VectorMemory: Old memories cleared', { removed: removedCount });

    return removedCount;
  }

  /**
   * Save memory to disk
   */
  private async saveMemory(): Promise<void> {
    try {
      const filePath = path.join(this.storePath, 'memory.json');
      await fs.writeFile(filePath, JSON.stringify(this.entries, null, 2));
    } catch (error) {
      logger.error('VectorMemory: Failed to save memory', { error });
    }
  }

  /**
   * Load memory from disk
   */
  private async loadMemory(): Promise<void> {
    try {
      const filePath = path.join(this.storePath, 'memory.json');
      const data = await fs.readFile(filePath, 'utf-8');
      this.entries = JSON.parse(data);
      logger.info('VectorMemory: Memory loaded', { count: this.entries.length });
    } catch (error) {
      logger.debug('VectorMemory: No existing memory found');
      this.entries = [];
    }
  }

  /**
   * Export memory for analysis
   */
  async export(): Promise<MemoryEntry[]> {
    return this.entries;
  }

  /**
   * Import memory
   */
  async import(entries: MemoryEntry[]): Promise<void> {
    this.entries = entries;
    await this.saveMemory();
    logger.info('VectorMemory: Memory imported', { count: entries.length });
  }
}

export const vectorMemory = new VectorMemory();

