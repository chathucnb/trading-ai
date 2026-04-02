'use client';

import { useState } from 'react';
import { cn } from '@/lib/utils';
import { FOREX_PAIRS, CRYPTO_PAIRS, type MarketType, type TradingPair } from '@/types/market';

interface MarketSelectorProps {
  selected: string;
  onSelect: (pair: TradingPair) => void;
}

export function MarketSelector({ selected, onSelect }: MarketSelectorProps) {
  const [tab, setTab] = useState<MarketType>('forex');
  const pairs = tab === 'forex' ? FOREX_PAIRS : CRYPTO_PAIRS;

  return (
    <div className="bg-gray-900 rounded-xl border border-gray-800 p-4">
      <div className="flex gap-2 mb-3">
        <button
          onClick={() => setTab('forex')}
          className={cn(
            'px-3 py-1.5 rounded-lg text-sm font-medium transition-colors',
            tab === 'forex' ? 'bg-blue-600 text-white' : 'text-gray-400 hover:text-white hover:bg-gray-800'
          )}
        >
          Forex
        </button>
        <button
          onClick={() => setTab('crypto')}
          className={cn(
            'px-3 py-1.5 rounded-lg text-sm font-medium transition-colors',
            tab === 'crypto' ? 'bg-purple-600 text-white' : 'text-gray-400 hover:text-white hover:bg-gray-800'
          )}
        >
          Crypto
        </button>
      </div>

      <div className="grid grid-cols-2 gap-1.5">
        {pairs.map((pair) => (
          <button
            key={pair.symbol}
            onClick={() => onSelect(pair)}
            className={cn(
              'px-3 py-2 rounded-lg text-sm text-left transition-colors',
              selected === pair.symbol
                ? 'bg-blue-600/20 text-blue-400 border border-blue-600/50'
                : 'text-gray-300 hover:bg-gray-800 border border-transparent'
            )}
          >
            <div className="font-medium">{pair.symbol}</div>
            {pair.market === 'crypto' && (
              <div className="text-xs text-gray-500">{pair.displayName}</div>
            )}
          </button>
        ))}
      </div>
    </div>
  );
}
