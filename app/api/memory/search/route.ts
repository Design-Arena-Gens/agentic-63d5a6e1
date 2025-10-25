import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { getTokenFromHeadersOrCookies, verifyTokenAsync } from '@/lib/auth';
import { listRecentMemory, searchMemory } from '@/lib/memory';

const schema = z.object({ query: z.string().min(1), topK: z.number().min(1).max(50).optional() });

export async function POST(req: NextRequest) {
  const token = getTokenFromHeadersOrCookies({ authorizationHeader: req.headers.get('authorization'), cookieHeader: req.headers.get('cookie') });
  if (!token || !(await verifyTokenAsync(token))) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const json = await req.json().catch(() => null);
  const parsed = schema.safeParse(json);
  if (!parsed.success) return NextResponse.json({ items: listRecentMemory(20) });
  const items = searchMemory(parsed.data.query, parsed.data.topK ?? 10);
  return NextResponse.json({ items });
}
