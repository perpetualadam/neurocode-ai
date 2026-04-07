'use client';

import { useState, useEffect } from 'react';
import axios from 'axios';

interface Insight {
  type: 'success' | 'warning' | 'error' | 'info';
  title: string;
  description: string;
  timestamp: string;
}

interface LearningStats {
  totalExecutions: number;
  successRate: number;
  commonPatterns: string[];
  recommendations: string[];
  insights: Insight[];
}

export default function Insights() {
  const [stats, setStats] = useState<LearningStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchInsights();
    const interval = setInterval(fetchInsights, 10000);
    return () => clearInterval(interval);
  }, []);

  const fetchInsights = async () => {
    try {
      const response = await axios.get(
        `${process.env.NEXT_PUBLIC_API_URL}/api/insights`
      );
      setStats(response.data);
      setLoading(false);
    } catch (error) {
      console.error('Failed to fetch insights:', error);
    }
  };

  if (loading) {
    return <div className="p-4 text-slate-400">Loading insights...</div>;
  }

  const getInsightColor = (type: string) => {
    switch (type) {
      case 'success':
        return 'bg-green-900 border-green-700 text-green-100';
      case 'warning':
        return 'bg-yellow-900 border-yellow-700 text-yellow-100';
      case 'error':
        return 'bg-red-900 border-red-700 text-red-100';
      default:
        return 'bg-blue-900 border-blue-700 text-blue-100';
    }
  };

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold text-white mb-2">Learning Insights</h2>
        <p className="text-slate-400">AI-generated insights from execution history</p>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-slate-800 rounded-lg p-4 border border-slate-700">
          <p className="text-slate-400 text-sm">Total Executions</p>
          <p className="text-3xl font-bold text-neuro-blue mt-2">
            {stats?.totalExecutions || 0}
          </p>
        </div>

        <div className="bg-slate-800 rounded-lg p-4 border border-slate-700">
          <p className="text-slate-400 text-sm">Success Rate</p>
          <p className="text-3xl font-bold text-green-400 mt-2">
            {stats?.successRate.toFixed(1)}%
          </p>
        </div>
      </div>

      {/* Common Patterns */}
      {stats?.commonPatterns && stats.commonPatterns.length > 0 && (
        <div className="bg-slate-800 rounded-lg p-4 border border-slate-700">
          <h3 className="text-lg font-semibold text-white mb-3">Common Patterns</h3>
          <div className="space-y-2">
            {stats.commonPatterns.map((pattern, idx) => (
              <div key={idx} className="flex items-center gap-2">
                <span className="text-neuro-purple">→</span>
                <span className="text-slate-300">{pattern}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Recommendations */}
      {stats?.recommendations && stats.recommendations.length > 0 && (
        <div className="bg-slate-800 rounded-lg p-4 border border-slate-700">
          <h3 className="text-lg font-semibold text-white mb-3">Recommendations</h3>
          <div className="space-y-2">
            {stats.recommendations.map((rec, idx) => (
              <div key={idx} className="flex items-start gap-2">
                <span className="text-yellow-400 mt-1">💡</span>
                <span className="text-slate-300">{rec}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Recent Insights */}
      {stats?.insights && stats.insights.length > 0 && (
        <div className="bg-slate-800 rounded-lg p-4 border border-slate-700">
          <h3 className="text-lg font-semibold text-white mb-3">Recent Insights</h3>
          <div className="space-y-2 max-h-96 overflow-y-auto">
            {stats.insights.map((insight, idx) => (
              <div
                key={idx}
                className={`p-3 rounded border ${getInsightColor(insight.type)}`}
              >
                <p className="font-semibold">{insight.title}</p>
                <p className="text-sm mt-1">{insight.description}</p>
                <p className="text-xs mt-2 opacity-75">
                  {new Date(insight.timestamp).toLocaleTimeString()}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

