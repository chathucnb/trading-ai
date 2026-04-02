'use client';

import { AgentDashboard } from '@/components/agents/AgentDashboard';
import { AgentReasoningStream } from '@/components/agents/AgentReasoningStream';

export default function AgentsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white mb-1">AI Trading Agents</h1>
        <p className="text-sm text-gray-400">Monitor your AI agents analyzing forex and crypto markets in real-time.</p>
      </div>

      <AgentDashboard />

      <div>
        <h2 className="text-lg font-medium text-white mb-3">Live Reasoning Stream</h2>
        <AgentReasoningStream />
      </div>
    </div>
  );
}
