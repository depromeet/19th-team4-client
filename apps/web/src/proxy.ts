import { type NextRequest, NextResponse } from 'next/server';

import { loginPath, protectedPath } from '@/shared/auth/return-path';
import { ACCESS } from '@/shared/server/session';

export const config = { matcher: ['/', '/my/:path*'] };

export function proxy(request: NextRequest) {
  if (request.method !== 'GET' && request.method !== 'HEAD') return NextResponse.next();

  const url = request.nextUrl;
  const hasAccess = Boolean(request.cookies.get(ACCESS)?.value);
  const returnTo = protectedPath(url);
  const redirect = (path: string) =>
    NextResponse.redirect(new URL(path, request.url), {
      headers: { 'Cache-Control': 'private, no-store' },
    });

  if (url.pathname === '/' && hasAccess) return redirect('/home');
  // 실제 세션 검증과 만료된 토큰의 갱신은 기존 API 요청에서 처리한다.
  if (returnTo && !hasAccess) return redirect(loginPath(returnTo));
  return NextResponse.next();
}
