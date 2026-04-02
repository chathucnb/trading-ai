'use client';

import { useAgentStore } from '@/store/agentStore';
import { cn } from '@/lib/utils';

export function AgentReasoningStream() {
  const reasoning = useAgentStore((s) => s.reasoning);

  if (reasoning.length === 0) {
    return (
      <div className="bg-gray-900 rounded-xl border border-gray-800 p-6 text-center text-gray-500">
        Agent reasoning will appear here in real-time.
      </div>
    );
  }

  return (
    <div className="space-y-2 max-h-[600px] overflow-y-auto">
      {reasoning.map((r, i) => (
        <div key={`${r.timestamp}-${i}`} className="bg-gray-900 rounded-lg border border-gray-800 p-3">
          <div className="flex items-center justify-between mb-1">
            <div className="flex items-center gap-2">
              <span className={cn(
                'px-2 py-0.5 rounded text-xs font-medium',
                r.agentName === 'NewsAgent' ? 'bg-blue-500/20 text-blue-400' :
                r.agentName === 'ChartAgent' ? 'bg-purple-500/20 text-purple-400' :
                'bg-green-500/20 text-green-400'
              )}>
                {r.agentName}
              </span>
              <span className="text-xs text-gray-400">{r.symbol}</span>
            </div>
            <span className="text-xs text-gray-600">
              {new Date(r.timestamp).toLocaleTimeString()}
            </span>
          </div>
          <p className="text-sm text-white mb-1">{r.action}</p>
          <p className="text-xs text-gray-400 line-clamp-2">{r.reasoning}</p>
          <div className="mt-1">
            <div className="flex items-center gap-1">
              <div className="h-1.5 flex-1 bg-gray-800 rounded-full overflow-hidden">
                <div
                  className={cn(
                    'h-full rounded-full',
                    r.confidence >= 70 ? 'bg-green-500' : r.confidence >= 40 ? 'bg-yellow-500' : 'bg-red-500'
                  )}
                  style={{ width: `${r.confidence}%` }}
                />
              </div>
              <span className="text-xs text-gray-500 w-8 text-right">{r.confidence}%</span>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
