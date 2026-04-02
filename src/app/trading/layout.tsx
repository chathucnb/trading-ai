'use client';

import { TradingNavbar } from '@/components/trading/TradingNavbar';
import { PriceTickerBar } from '@/components/trading/PriceTickerBar';
import { useWebSocket } from '@/hooks/useWebSocket';

export default function TradingLayout({ children }: { children: React.ReactNode }) {
  useWebSocket();

  return (
    <div className="min-h-screen bg-gray-950 text-white">
      <TradingNavbar />
      <PriceTickerBar />
      <main className="max-w-7xl mx-auto px-4 py-6">
        {children}
      </main>
    </div>
  );
}
