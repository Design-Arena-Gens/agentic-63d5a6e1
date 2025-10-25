import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { signToken } from '@/lib/auth';

const schema = z.object({ email: z.string().email(), password: z.string().min(4) });

export async function POST(req: NextRequest) {
  const json = await req.json().catch(() => null);
  const parsed = schema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid credentials' }, { status: 400 });
  }
  const { email, password } = parsed.data;
  // Demo: single user, replace with DB lookup
  if (process.env.DEMO_EMAIL && process.env.DEMO_PASS) {
    if (email !== process.env.DEMO_EMAIL || password !== process.env.DEMO_PASS) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
  }
  const token = await signToken(email);
  return NextResponse.json({ token });
}
