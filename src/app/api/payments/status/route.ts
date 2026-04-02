import { NextRequest, NextResponse } from 'next/server';

export async function GET(req: NextRequest) {
  const email = req.nextUrl.searchParams.get('email');
  if (!email) {
    return NextResponse.json({ tier: 'free' });
  }

  // In production, look up user subscription from DB
  // For now, return free tier
  return NextResponse.json({
    tier: 'free',
    email,
  });
}
