'use client';

import { usePriceStore } from '@/store/priceStore';
import { cn } from '@/lib/utils';

const DISPLAY_PAIRS = ['EUR/USD', 'GBP/USD', 'USD/JPY', 'BTC/USD', 'ETH/USD', 'SOL/USD'];

export function PriceTickerBar() {
  const prices = usePriceStore((s) => s.prices);

  return (
    <div className="bg-gray-950 border-b border-gray-800 overflow-x-auto">
      <div className="flex items-center gap-4 px-4 py-1.5 min-w-max">
        {DISPLAY_PAIRS.map((symbol) => {
          const p = prices[symbol];
          const price = p ? ((p.bid + p.ask) / 2).toFixed(symbol.includes('JPY') ? 3 : symbol.includes('BTC') ? 2 : 5) : '—';
          const isUp = p ? p.change >= 0 : true;

          return (
            <div key={symbol} className="flex items-center gap-2 text-xs">
              <span className="text-gray-400 font-medium">{symbol}</span>
              <span className={cn('font-mono', isUp ? 'text-green-400' : 'text-red-400')}>
                {price}
              </span>
              {p && (
                <span className={cn('text-[10px]', isUp ? 'text-green-500' : 'text-red-500')}>
                  {isUp ? '+' : ''}{p.changePercent.toFixed(3)}%
                </span>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
