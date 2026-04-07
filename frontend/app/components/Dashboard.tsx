'use client';

import { useState, useEffect } from 'react';
import axios from 'axios';

interface DashboardMetrics {
  totalRequests: number;
  successRate: number;
  averageResponseTime: number;
  agentStats: Record<string, any>;
  recentTraces: any[];
}

export default function Dashboard() {
  const [metrics, setMetrics] = useState<DashboardMetrics | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchMetrics();
    const interval = setInterval(fetchMetrics, 5000);
    return () => clearInterval(interval);
  }, []);

  const fetchMetrics = async () => {
    try {
      const response = await axios.get(
        `${process.env.NEXT_PUBLIC_API_URL}/api/metrics`
      );
      setMetrics(response.data);
      setLoading(false);
    } catch (error) {
      console.error('Failed to fetch metrics:', error);
    }
  };

  if (loading) {
    return <div className="p-4 text-slate-400">Loading metrics...</div>;
  }

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold text-white mb-2">Dashboard</h2>
        <p className="text-slate-400">Real-time system metrics and insights</p>
      </div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {/* Total Requests */}
        <div className="bg-slate-800 rounded-lg p-4 border border-slate-700">
          <p className="text-slate-400 text-sm">Total Requests</p>
          <p className="text-3xl font-bold text-neuro-blue mt-2">
            {metrics?.totalRequests || 0}
          </p>
        </div>

        {/* Success Rate */}
        <div className="bg-slate-800 rounded-lg p-4 border border-slate-700">
          <p className="text-slate-400 text-sm">Success Rate</p>
          <p className="text-3xl font-bold text-green-400 mt-2">
            {metrics?.successRate.toFixed(1)}%
          </p>
        </div>

        {/* Avg Response Time */}
        <div className="bg-slate-800 rounded-lg p-4 border border-slate-700">
          <p className="text-slate-400 text-sm">Avg Response Time</p>
          <p className="text-3xl font-bold text-neuro-purple mt-2">
            {metrics?.averageResponseTime.toFixed(0)}ms
          </p>
        </div>

        {/* Active Agents */}
        <div className="bg-slate-800 rounded-lg p-4 border border-slate-700">
          <p className="text-slate-400 text-sm">Active Agents</p>
          <p className="text-3xl font-bold text-yellow-400 mt-2">
            {Object.keys(metrics?.agentStats || {}).length}
          </p>
        </div>
      </div>

      {/* Agent Status */}
      <div className="bg-slate-800 rounded-lg p-4 border border-slate-700">
        <h3 className="text-lg font-semibold text-white mb-4">Agent Status</h3>
        <div className="space-y-2">
          {metrics?.agentStats &&
            Object.entries(metrics.agentStats).map(([agent, stats]: [string, any]) => (
              <div key={agent} className="flex items-center justify-between">
                <span className="text-slate-300">{agent}</span>
                <div className="flex items-center gap-2">
                  <div className="w-32 bg-slate-700 rounded-full h-2">
                    <div
                      className="bg-neuro-blue h-2 rounded-full"
                      style={{ width: `${stats.successRate}%` }}
                    />
                  </div>
                  <span className="text-sm text-slate-400">{stats.successRate}%</span>
                </div>
              </div>
            ))}
        </div>
      </div>

      {/* Recent Traces */}
      <div className="bg-slate-800 rounded-lg p-4 border border-slate-700">
        <h3 className="text-lg font-semibold text-white mb-4">Recent Traces</h3>
        <div className="space-y-2 max-h-64 overflow-y-auto">
          {metrics?.recentTraces && metrics.recentTraces.length > 0 ? (
            metrics.recentTraces.map((trace: any) => (
              <div
                key={trace.id}
                className="p-2 bg-slate-700 rounded text-sm text-slate-300 hover:bg-slate-600 cursor-pointer"
              >
                <p className="font-mono">{trace.objective}</p>
                <p className="text-xs text-slate-500">
                  {trace.totalDuration}ms • {trace.successRate?.toFixed(1)}% success
                </p>
              </div>
            ))
          ) : (
            <p className="text-slate-500">No traces yet</p>
          )}
        </div>
      </div>
    </div>
  );
}

