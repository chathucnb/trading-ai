'use client';

import { cn } from '@/lib/utils';
import type { VerifiedSignal } from '@/types/agents';
import { ArrowUp, ArrowDown, Clock, Target, ShieldAlert } from 'lucide-react';

interface Props {
  signal: VerifiedSignal;
}

export function VerifiedSignalCard({ signal }: Props) {
  const isBuy = signal.direction === 'BUY';

  return (
    <div className={cn(
      'bg-gray-900 rounded-xl border p-4',
      isBuy ? 'border-green-800/50' : 'border-red-800/50'
    )}>
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <div className={cn(
            'p-1.5 rounded-lg',
            isBuy ? 'bg-green-500/10' : 'bg-red-500/10'
          )}>
            {isBuy ? <ArrowUp className="w-4 h-4 text-green-400" /> : <ArrowDown className="w-4 h-4 text-red-400" />}
          </div>
          <div>
            <span className="text-white font-medium">{signal.symbol}</span>
            <span className={cn('ml-2 text-sm font-bold', isBuy ? 'text-green-400' : 'text-red-400')}>
              {signal.direction}
            </span>
          </div>
        </div>
        <div className="flex items-center gap-1">
          <ShieldAlert className="w-3.5 h-3.5 text-blue-400" />
          <span className="text-sm font-mono text-blue-400">{signal.confidence.toFixed(0)}%</span>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-3 mb-3 text-xs">
        <div>
          <span className="text-gray-500 block">Entry</span>
          <span className="text-white font-mono">{signal.entry || '—'}</span>
        </div>
        <div>
          <span className="text-gray-500 block">Stop Loss</span>
          <span className="text-red-400 font-mono">{signal.stopLoss || '—'}</span>
        </div>
        <div>
          <span className="text-gray-500 block">Take Profit</span>
          <span className="text-green-400 font-mono">{signal.takeProfit || '—'}</span>
        </div>
      </div>

      <p className="text-xs text-gray-400 mb-2 line-clamp-3">{signal.combinedReasoning}</p>

      <div className="flex items-center justify-between text-xs text-gray-600">
        <div className="flex items-center gap-1">
          <Clock className="w-3 h-3" />
          <span>{new Date(signal.createdAt).toLocaleTimeString()}</span>
        </div>
        <div className="flex items-center gap-2">
          {signal.sources.news.length > 0 && <span className="text-blue-500">News</span>}
          {signal.sources.chart && <span className="text-purple-500">Chart</span>}
        </div>
      </div>
    </div>
  );
}
