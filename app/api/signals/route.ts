import { NextRequest, NextResponse } from 'next/server';
import { getTokenFromHeadersOrCookies, verifyTokenAsync } from '@/lib/auth';
import { listSignals } from '@/lib/signals';

export async function GET(req: NextRequest) {
  const token = getTokenFromHeadersOrCookies({ authorizationHeader: req.headers.get('authorization'), cookieHeader: req.headers.get('cookie') });
  if (!token || !(await verifyTokenAsync(token))) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  return NextResponse.json({ items: listSignals(50) });
}
