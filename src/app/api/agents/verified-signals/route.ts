import { NextRequest, NextResponse } from 'next/server';
import { getRedisClient, isRedisAvailable } from '@/lib/forex/cache/redisClient';

export async function GET(req: NextRequest) {
  const limit = parseInt(req.nextUrl.searchParams.get('limit') ?? '20', 10);

  if (!isRedisAvailable()) {
    return NextResponse.json({ signals: [] });
  }

  try {
    const redis = getRedisClient();
    const raw = await redis.lrange('agent:verified-signals:log', 0, limit - 1);
    const signals = raw.map((r) => JSON.parse(r));
    return NextResponse.json({ signals });
  } catch {
    return NextResponse.json({ signals: [] });
  }
}
