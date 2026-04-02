const BASE_URL = 'https://finnhub.io/api/v1';

function getApiKey(): string {
  return process.env.FINNHUB_API_KEY ?? '';
}

export interface FinnhubArticle {
  id: number;
  headline: string;
  summary: string;
  source: string;
  url: string;
  datetime: number;
  category: string;
  related: string;
  image: string;
}

export async function fetchGeneralNews(category: string = 'general'): Promise<FinnhubArticle[]> {
  const res = await fetch(
    `${BASE_URL}/news?category=${category}&token=${getApiKey()}`
  );
  if (!res.ok) return [];
  const data = await res.json();
  return Array.isArray(data) ? data : [];
}

export async function fetchForexNews(): Promise<FinnhubArticle[]> {
  return fetchGeneralNews('forex');
}

export async function fetchCryptoNews(): Promise<FinnhubArticle[]> {
  return fetchGeneralNews('crypto');
}

export async function fetchCompanyNews(symbol: string, daysBack: number = 1): Promise<FinnhubArticle[]> {
  const to = new Date().toISOString().slice(0, 10);
  const from = new Date(Date.now() - daysBack * 86400000).toISOString().slice(0, 10);
  const res = await fetch(
    `${BASE_URL}/company-news?symbol=${encodeURIComponent(symbol)}&from=${from}&to=${to}&token=${getApiKey()}`
  );
  if (!res.ok) return [];
  const data = await res.json();
  return Array.isArray(data) ? data : [];
}
