import { NextRequest, NextResponse } from 'next/server';
import { getRedisClient, isRedisAvailable } from '@/lib/forex/cache/redisClient';

export async function GET(req: NextRequest) {
  const limit = parseInt(req.nextUrl.searchParams.get('limit') ?? '50', 10);

  if (!isRedisAvailable()) {
    return NextResponse.json({ reasoning: [] });
  }

  try {
    const redis = getRedisClient();
    const raw = await redis.lrange('agent:reasoning:log', 0, limit - 1);
    const reasoning = raw.map((r) => JSON.parse(r));
    return NextResponse.json({ reasoning });
  } catch {
    return NextResponse.json({ reasoning: [] });
  }
}
