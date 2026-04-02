import { NextResponse } from 'next/server';

export async function GET() {
  const checks: Record<string, string> = {};

  try {
    const { getRedisClient, isRedisAvailable } = await import('@/lib/forex/cache/redisClient');
    if (isRedisAvailable()) {
      await getRedisClient().ping();
      checks.redis = 'ok';
    } else {
      checks.redis = 'unavailable';
    }
  } catch {
    checks.redis = 'error';
  }

  try {
    const { getDbPool } = await import('@/lib/forex/db/client');
    await getDbPool().query('SELECT 1');
    checks.database = 'ok';
  } catch {
    checks.database = 'error';
  }

  const allOk = Object.values(checks).every((v) => v === 'ok');

  return NextResponse.json({
    status: allOk ? 'healthy' : 'degraded',
    uptime: process.uptime(),
    timestamp: new Date().toISOString(),
    checks,
  });
}
