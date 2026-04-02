'use client';

import { useState } from 'react';
import { MarketSelector } from '@/components/trading/MarketSelector';
import { usePriceStore } from '@/store/priceStore';
import { useAgentStore } from '@/store/agentStore';
import { useNewsStore } from '@/store/newsStore';
import type { TradingPair } from '@/types/market';
import { cn } from '@/lib/utils';
import { ArrowUp, ArrowDown, Bot, Newspaper, Shield } from 'lucide-react';

export default function DashboardPage() {
  const [selectedPair, setSelectedPair] = useState('EUR/USD');
  const prices = usePriceStore((s) => s.prices);
  const reasoning = useAgentStore((s) => s.reasoning);
  const verifiedSignals = useAgentStore((s) => s.verifiedSignals);
  const newsEvents = useNewsStore((s) => s.events);

  const price = prices[selectedPair];
  const mid = price ? (price.bid + price.ask) / 2 : 0;
  const isUp = price ? price.change >= 0 : true;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
      {/* Left: Market Selector */}
      <div className="lg:col-span-1">
        <MarketSelector
          selected={selectedPair}
          onSelect={(pair: TradingPair) => setSelectedPair(pair.symbol)}
        />
      </div>

      {/* Center: Price Display + Signals */}
      <div className="lg:col-span-2 space-y-6">
        {/* Big Price Display */}
        <div className="bg-gray-900 rounded-xl border border-gray-800 p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold text-white">{selectedPair}</h2>
            {price && (
              <div className={cn('flex items-center gap-1', isUp ? 'text-green-400' : 'text-red-400')}>
                {isUp ? <ArrowUp className="w-4 h-4" /> : <ArrowDown className="w-4 h-4" />}
                <span className="text-sm font-mono">{price.changePercent.toFixed(3)}%</span>
              </div>
            )}
          </div>
          <div className="text-4xl font-mono font-bold text-white mb-4">
            {mid ? mid.toFixed(selectedPair.includes('JPY') ? 3 : selectedPair.includes('BTC') ? 2 : 5) : 'Connecting...'}
          </div>
          {price && (
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <span className="text-gray-500">Bid</span>
                <span className="text-white font-mono ml-2">{price.bid.toFixed(5)}</span>
              </div>
              <div>
                <span className="text-gray-500">Ask</span>
                <span className="text-white font-mono ml-2">{price.ask.toFixed(5)}</span>
              </div>
            </div>
          )}
        </div>

        {/* Verified Signals */}
        <div className="bg-gray-900 rounded-xl border border-gray-800 p-4">
          <h3 className="text-sm font-medium text-white mb-3 flex items-center gap-2">
            <Shield className="w-4 h-4 text-green-400" />
            Verified Signals
          </h3>
          {verifiedSignals.length === 0 ? (
            <p className="text-xs text-gray-500">No verified signals yet. Agents are analyzing markets.</p>
          ) : (
            <div className="space-y-2">
              {verifiedSignals.slice(0, 5).map((s) => (
                <div key={s.id} className={cn(
                  'flex items-center justify-between p-2 rounded-lg',
                  s.direction === 'BUY' ? 'bg-green-500/5 border border-green-800/30' : 'bg-red-500/5 border border-red-800/30'
                )}>
                  <div className="flex items-center gap-2">
                    <span className={cn('text-xs font-bold', s.direction === 'BUY' ? 'text-green-400' : 'text-red-400')}>
                      {s.direction}
                    </span>
                    <span className="text-sm text-white">{s.symbol}</span>
                  </div>
                  <span className="text-xs text-gray-400 font-mono">{s.confidence.toFixed(0)}%</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Right: Activity Feed */}
      <div className="lg:col-span-1 space-y-4">
        {/* AI Activity */}
        <div className="bg-gray-900 rounded-xl border border-gray-800 p-4">
          <h3 className="text-sm font-medium text-white mb-3 flex items-center gap-2">
            <Bot className="w-4 h-4 text-purple-400" />
            AI Activity
          </h3>
          <div className="space-y-2 max-h-48 overflow-y-auto">
            {reasoning.length === 0 ? (
              <p className="text-xs text-gray-500">Waiting for agent activity...</p>
            ) : (
              reasoning.slice(0, 10).map((r, i) => (
                <div key={`${r.timestamp}-${i}`} className="text-xs p-2 bg-gray-800/50 rounded">
                  <div className="flex items-center gap-1 mb-0.5">
                    <span className="text-purple-400">{r.agentName}</span>
                    <span className="text-gray-600">·</span>
                    <span className="text-gray-500">{r.symbol}</span>
                  </div>
                  <p className="text-gray-300 line-clamp-1">{r.action}</p>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Latest News */}
        <div className="bg-gray-900 rounded-xl border border-gray-800 p-4">
          <h3 className="text-sm font-medium text-white mb-3 flex items-center gap-2">
            <Newspaper className="w-4 h-4 text-blue-400" />
            Latest News
          </h3>
          <div className="space-y-2 max-h-48 overflow-y-auto">
            {newsEvents.length === 0 ? (
              <p className="text-xs text-gray-500">No news events yet.</p>
            ) : (
              newsEvents.slice(0, 8).map((n) => (
                <div key={n.id} className="text-xs p-2 bg-gray-800/50 rounded">
                  <p className="text-gray-300 line-clamp-2">{n.title}</p>
                  <div className="flex items-center gap-1 mt-1">
                    <span className={cn(
                      'text-[10px]',
                      n.sentiment === 'BULLISH' ? 'text-green-400' : n.sentiment === 'BEARISH' ? 'text-red-400' : 'text-gray-400'
                    )}>
                      {n.sentiment}
                    </span>
                    <span className="text-gray-600">·</span>
                    <span className="text-gray-500">{n.source}</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
