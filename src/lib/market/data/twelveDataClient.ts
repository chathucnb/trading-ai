const BASE_URL = 'https://api.twelvedata.com';

function getApiKey(): string {
  return process.env.TWELVE_DATA_API_KEY ?? '';
}

export interface TwelveDataPrice {
  symbol: string;
  price: number;
  timestamp: number;
}

export interface TwelveDataCandle {
  datetime: string;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

export async function fetchPrice(symbol: string): Promise<TwelveDataPrice> {
  const res = await fetch(`${BASE_URL}/price?symbol=${encodeURIComponent(symbol)}&apikey=${getApiKey()}`);
  const data = await res.json();
  return {
    symbol,
    price: parseFloat(data.price),
    timestamp: Date.now(),
  };
}

export async function fetchTimeSeries(
  symbol: string,
  interval: string = '1h',
  outputSize: number = 50
): Promise<TwelveDataCandle[]> {
  const res = await fetch(
    `${BASE_URL}/time_series?symbol=${encodeURIComponent(symbol)}&interval=${interval}&outputsize=${outputSize}&apikey=${getApiKey()}`
  );
  const data = await res.json();
  if (!data.values) return [];
  return data.values.map((v: Record<string, string>) => ({
    datetime: v.datetime,
    open: parseFloat(v.open),
    high: parseFloat(v.high),
    low: parseFloat(v.low),
    close: parseFloat(v.close),
    volume: parseFloat(v.volume || '0'),
  }));
}

export async function fetchMultiplePrices(symbols: string[]): Promise<TwelveDataPrice[]> {
  const joined = symbols.join(',');
  const res = await fetch(`${BASE_URL}/price?symbol=${encodeURIComponent(joined)}&apikey=${getApiKey()}`);
  const data = await res.json();

  if (symbols.length === 1) {
    return [{ symbol: symbols[0], price: parseFloat(data.price), timestamp: Date.now() }];
  }

  return Object.entries(data).map(([sym, val]) => ({
    symbol: sym,
    price: parseFloat((val as Record<string, string>).price),
    timestamp: Date.now(),
  }));
}
