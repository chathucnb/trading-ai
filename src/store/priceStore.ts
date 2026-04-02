import { create } from 'zustand';

interface PriceData {
  symbol: string;
  bid: number;
  ask: number;
  change: number;
  changePercent: number;
  timestamp: number;
}

interface PriceStore {
  prices: Record<string, PriceData>;
  updatePrice: (symbol: string, bid: number, ask: number) => void;
}

export const usePriceStore = create<PriceStore>((set) => ({
  prices: {},
  updatePrice: (symbol, bid, ask) =>
    set((state) => {
      const prev = state.prices[symbol];
      const mid = (bid + ask) / 2;
      const prevMid = prev ? (prev.bid + prev.ask) / 2 : mid;
      const change = mid - prevMid;
      const changePercent = prevMid > 0 ? (change / prevMid) * 100 : 0;

      return {
        prices: {
          ...state.prices,
          [symbol]: { symbol, bid, ask, change, changePercent, timestamp: Date.now() },
        },
      };
    }),
}));
