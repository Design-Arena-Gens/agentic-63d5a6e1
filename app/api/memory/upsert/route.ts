import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { getTokenFromHeadersOrCookies, verifyTokenAsync } from '@/lib/auth';
import { upsertMemory } from '@/lib/memory';

const schema = z.object({ text: z.string().min(1).max(2000) });

export async function POST(req: NextRequest) {
  const token = getTokenFromHeadersOrCookies({ authorizationHeader: req.headers.get('authorization'), cookieHeader: req.headers.get('cookie') });
  if (!token || !(await verifyTokenAsync(token))) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const json = await req.json().catch(() => null);
  const parsed = schema.safeParse(json);
  if (!parsed.success) return NextResponse.json({ error: 'Invalid payload' }, { status: 400 });
  const item = upsertMemory(parsed.data.text);
  return NextResponse.json({ item });
}
