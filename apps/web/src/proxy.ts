import { type NextRequest, NextResponse } from 'next/server';

import { ACCESS } from '@/shared/server/session';

export const config = { matcher: '/' };

export function proxy(request: NextRequest) {
  if (
    (request.method === 'GET' || request.method === 'HEAD') &&
    request.cookies.get(ACCESS)?.value
  ) {
    return NextResponse.redirect(new URL('/home', request.url), {
      headers: { 'Cache-Control': 'private, no-store' },
    });
  }

  return NextResponse.next();
}
