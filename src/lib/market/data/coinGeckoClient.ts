import { COINGECKO_ID_MAP } from '@/types/market';

const BASE_URL = 'https://api.coingecko.com/api/v3';

function getHeaders(): HeadersInit {
  const key = process.env.COINGECKO_API_KEY;
  if (key) return { 'x-cg-demo-api-key': key };
  return {};
}

export interface CryptoPrice {
  symbol: string;
  price: number;
  change24h: number;
  volume24h: number;
  marketCap: number;
  timestamp: number;
}

export async function fetchCryptoPrices(symbols: string[]): Promise<CryptoPrice[]> {
  const ids = symbols
    .map((s) => COINGECKO_ID_MAP[s])
    .filter(Boolean)
    .join(',');

  if (!ids) return [];

  const res = await fetch(
    `${BASE_URL}/simple/price?ids=${ids}&vs_currencies=usd&include_24hr_change=true&include_24hr_vol=true&include_market_cap=true`,
    { headers: getHeaders() }
  );
  const data = await res.json();

  const results: CryptoPrice[] = [];
  for (const sym of symbols) {
    const id = COINGECKO_ID_MAP[sym];
    if (!id || !data[id]) continue;
    const d = data[id];
    results.push({
      symbol: `${sym}/USD`,
      price: d.usd ?? 0,
      change24h: d.usd_24h_change ?? 0,
      volume24h: d.usd_24h_vol ?? 0,
      marketCap: d.usd_market_cap ?? 0,
      timestamp: Date.now(),
    });
  }
  return results;
}

export interface CryptoCandle {
  timestamp: number;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

export async function fetchCryptoOHLCV(
  symbol: string,
  days: number = 7
): Promise<CryptoCandle[]> {
  const id = COINGECKO_ID_MAP[symbol];
  if (!id) return [];

  const res = await fetch(
    `${BASE_URL}/coins/${id}/ohlc?vs_currency=usd&days=${days}`,
    { headers: getHeaders() }
  );
  const data = await res.json();

  if (!Array.isArray(data)) return [];

  return data.map((d: number[]) => ({
    timestamp: d[0],
    open: d[1],
    high: d[2],
    low: d[3],
    close: d[4],
    volume: 0,
  }));
}
