import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { getTokenFromHeadersOrCookies, verifyToken } from '@/lib/auth';

const PUBLIC_PATHS = new Set<string>(['/', '/login', '/api/auth/login']);

export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  if (PUBLIC_PATHS.has(pathname)) return NextResponse.next();
  if (pathname.startsWith('/_next') || pathname.startsWith('/api/analyze')) return NextResponse.next();

  const token = getTokenFromHeadersOrCookies({
    authorizationHeader: req.headers.get('authorization'),
    cookieHeader: req.headers.get('cookie')
  });
  if (!token || !verifyToken(token)) {
    if (pathname.startsWith('/api/')) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    const url = req.nextUrl.clone();
    url.pathname = '/login';
    return NextResponse.redirect(url);
  }
  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!_next|favicon.ico).*)']
};
