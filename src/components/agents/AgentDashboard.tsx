'use client';

import { useAgentStore } from '@/store/agentStore';
import { cn } from '@/lib/utils';
import { Bot, Newspaper, BarChart3, Shield } from 'lucide-react';

const AGENT_META = {
  NewsAgent: { icon: Newspaper, color: 'blue', description: 'Monitors financial news and analyzes market impact with AI' },
  ChartAgent: { icon: BarChart3, color: 'purple', description: 'Analyzes chart patterns and identifies trading opportunities' },
  CrossVerifyAgent: { icon: Shield, color: 'green', description: 'Cross-verifies signals from multiple sources for high confidence' },
};

const STATUS_COLORS: Record<string, string> = {
  running: 'bg-green-500',
  analyzing: 'bg-yellow-500 animate-pulse',
  error: 'bg-red-500',
  idle: 'bg-gray-500',
  stopped: 'bg-gray-600',
};

export function AgentDashboard() {
  const statuses = useAgentStore((s) => s.agentStatuses);

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      {Object.entries(AGENT_META).map(([name, meta]) => {
        const Icon = meta.icon;
        const info = statuses[name];
        const status = info?.status ?? 'idle';

        return (
          <div key={name} className="bg-gray-900 rounded-xl border border-gray-800 p-4">
            <div className="flex items-center gap-3 mb-3">
              <div className={cn('p-2 rounded-lg', `bg-${meta.color}-500/10`)}>
                <Icon className={cn('w-5 h-5', `text-${meta.color}-400`)} />
              </div>
              <div>
                <h3 className="text-sm font-medium text-white">{name}</h3>
                <div className="flex items-center gap-1.5 mt-0.5">
                  <div className={cn('w-2 h-2 rounded-full', STATUS_COLORS[status])} />
                  <span className="text-xs text-gray-400 capitalize">{status}</span>
                </div>
              </div>
            </div>
            <p className="text-xs text-gray-500 mb-3">{meta.description}</p>
            <div className="text-xs text-gray-400">
              Signals today: <span className="text-white font-mono">{info?.signalsToday ?? 0}</span>
            </div>
          </div>
        );
      })}
    </div>
  );
}
