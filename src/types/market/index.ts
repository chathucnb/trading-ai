export type MarketType = 'forex' | 'crypto';

export interface TradingPair {
  symbol: string;
  base: string;
  quote: string;
  displayName: string;
  market: MarketType;
  decimals: number;
}

export const FOREX_PAIRS: TradingPair[] = [
  { symbol: 'EUR/USD', base: 'EUR', quote: 'USD', displayName: 'EUR/USD', market: 'forex', decimals: 5 },
  { symbol: 'GBP/USD', base: 'GBP', quote: 'USD', displayName: 'GBP/USD', market: 'forex', decimals: 5 },
  { symbol: 'USD/JPY', base: 'USD', quote: 'JPY', displayName: 'USD/JPY', market: 'forex', decimals: 3 },
  { symbol: 'USD/CHF', base: 'USD', quote: 'CHF', displayName: 'USD/CHF', market: 'forex', decimals: 5 },
  { symbol: 'AUD/USD', base: 'AUD', quote: 'USD', displayName: 'AUD/USD', market: 'forex', decimals: 5 },
  { symbol: 'USD/CAD', base: 'USD', quote: 'CAD', displayName: 'USD/CAD', market: 'forex', decimals: 5 },
  { symbol: 'NZD/USD', base: 'NZD', quote: 'USD', displayName: 'NZD/USD', market: 'forex', decimals: 5 },
  { symbol: 'EUR/GBP', base: 'EUR', quote: 'GBP', displayName: 'EUR/GBP', market: 'forex', decimals: 5 },
  { symbol: 'EUR/JPY', base: 'EUR', quote: 'JPY', displayName: 'EUR/JPY', market: 'forex', decimals: 3 },
  { symbol: 'GBP/JPY', base: 'GBP', quote: 'JPY', displayName: 'GBP/JPY', market: 'forex', decimals: 3 },
];

export const CRYPTO_PAIRS: TradingPair[] = [
  { symbol: 'BTC/USD', base: 'BTC', quote: 'USD', displayName: 'Bitcoin', market: 'crypto', decimals: 2 },
  { symbol: 'ETH/USD', base: 'ETH', quote: 'USD', displayName: 'Ethereum', market: 'crypto', decimals: 2 },
  { symbol: 'SOL/USD', base: 'SOL', quote: 'USD', displayName: 'Solana', market: 'crypto', decimals: 4 },
  { symbol: 'BNB/USD', base: 'BNB', quote: 'USD', displayName: 'BNB', market: 'crypto', decimals: 2 },
  { symbol: 'XRP/USD', base: 'XRP', quote: 'USD', displayName: 'Ripple', market: 'crypto', decimals: 6 },
  { symbol: 'ADA/USD', base: 'ADA', quote: 'USD', displayName: 'Cardano', market: 'crypto', decimals: 6 },
  { symbol: 'DOGE/USD', base: 'DOGE', quote: 'USD', displayName: 'Dogecoin', market: 'crypto', decimals: 6 },
  { symbol: 'AVAX/USD', base: 'AVAX', quote: 'USD', displayName: 'Avalanche', market: 'crypto', decimals: 4 },
];

export const ALL_PAIRS: TradingPair[] = [...FOREX_PAIRS, ...CRYPTO_PAIRS];

export const COINGECKO_ID_MAP: Record<string, string> = {
  BTC: 'bitcoin',
  ETH: 'ethereum',
  SOL: 'solana',
  BNB: 'binancecoin',
  XRP: 'ripple',
  ADA: 'cardano',
  DOGE: 'dogecoin',
  AVAX: 'avalanche-2',
};

export function findPair(symbol: string): TradingPair | undefined {
  return ALL_PAIRS.find((p) => p.symbol === symbol);
}
