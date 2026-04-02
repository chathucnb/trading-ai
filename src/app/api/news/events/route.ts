import { NextRequest, NextResponse } from 'next/server';
import { getRedisClient, isRedisAvailable, CacheKeys } from '@/lib/forex/cache/redisClient';

export async function GET(req: NextRequest) {
  const symbol = req.nextUrl.searchParams.get('symbol');
  const limit = parseInt(req.nextUrl.searchParams.get('limit') ?? '20', 10);

  if (!isRedisAvailable()) {
    return NextResponse.json({ events: [], message: 'Redis unavailable' });
  }

  try {
    const redis = getRedisClient();

    if (symbol) {
      const raw = await redis.lrange(CacheKeys.recentNews(symbol), 0, limit - 1);
      const events = raw.map((r) => JSON.parse(r));
      return NextResponse.json({ events });
    }

    // Get news from all major pairs
    const allNews: unknown[] = [];
    const symbols = ['EUR/USD', 'GBP/USD', 'USD/JPY', 'BTC/USD', 'ETH/USD', 'SOL/USD'];
    for (const sym of symbols) {
      const raw = await redis.lrange(CacheKeys.recentNews(sym), 0, 9);
      allNews.push(...raw.map((r) => JSON.parse(r)));
    }

    // Dedupe and sort by time
    const seen = new Set<string>();
    const unique = allNews.filter((n: unknown) => {
      const event = n as { id: string };
      if (seen.has(event.id)) return false;
      seen.add(event.id);
      return true;
    });
    unique.sort((a: unknown, b: unknown) => (b as { publishedAt: number }).publishedAt - (a as { publishedAt: number }).publishedAt);

    return NextResponse.json({ events: unique.slice(0, limit) });
  } catch (err) {
    return NextResponse.json({ events: [], error: (err as Error).message }, { status: 500 });
  }
}
