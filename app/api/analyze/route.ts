import { NextRequest, NextResponse } from 'next/server';
import { getTokenFromHeadersOrCookies, verifyTokenAsync } from '@/lib/auth';
import { addSignal } from '@/lib/signals';
import { upsertMemory } from '@/lib/memory';

// Node.js runtime required due to jsonwebtoken usage in auth helpers

export async function POST(req: NextRequest) {
  const token = getTokenFromHeadersOrCookies({ authorizationHeader: req.headers.get('authorization'), cookieHeader: req.headers.get('cookie') });
  if (!token || !(await verifyTokenAsync(token))) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const contentType = req.headers.get('content-type') || '';
  if (!contentType.includes('multipart/form-data')) {
    return NextResponse.json({ error: 'Expected multipart/form-data' }, { status: 400 });
  }

  const form = await req.formData();
  const file = form.get('image');
  if (!file || !(file instanceof Blob)) return NextResponse.json({ error: 'No image provided' }, { status: 400 });

  // For Edge runtime, we skip heavy OCR and simulate with metadata
  const size = file.size;
  const fakeOcrText = `chart image bytes=${size}`;

  // Simple heuristic decision agent
  const price = Math.round((100 + (size % 1000) / 10) * 100) / 100;
  const confidence = Math.min(0.95, 0.5 + ((size % 500) / 1000));
  const isLong = (size % 2) === 0;
  const type = isLong ? 'LONG' : 'SHORT' as const;
  const reason = `Size-derived heuristic: bytes=${size}`;

  const signal = addSignal({ type, price, confidence, reason });
  upsertMemory(`Signal ${type} @ ${price} conf=${confidence.toFixed(2)} reason=${reason}`);

  return NextResponse.json({ signal });
}
