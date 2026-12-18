import { type NextRequest, NextResponse } from 'next/server';

export function backendFetch(path: string, init: RequestInit = {}) {
  const base = process.env.BACKEND_API_BASE_URL;
  if (!base) throw new Error('BACKEND_API_BASE_URL을 설정해 주세요.');

  return fetch(base.replace(/\/$/, '') + path, {
    ...init,
    cache: 'no-store',
    redirect: 'error',
  });
}

export function isSameOrigin(request: NextRequest) {
  const origin = request.headers.get('origin');
  const app = process.env.NEXT_PUBLIC_KAKAO_REDIRECT_URI;
  return origin === (app ? new URL(app).origin : request.nextUrl.origin);
}

type BffError = { code: string; status: number };

export const BFF_ERRORS = {
  MISSING_ACCESS_TOKEN: { code: 'MISSING_ACCESS_TOKEN', status: 401 },
  MISSING_REFRESH_TOKEN: { code: 'MISSING_REFRESH_TOKEN', status: 401 },
  INVALID_ORIGIN: { code: 'INVALID_ORIGIN', status: 403 },
  NOT_FOUND: { code: 'NOT_FOUND', status: 404 },
  METHOD_NOT_ALLOWED: { code: 'METHOD_NOT_ALLOWED', status: 405 },
  INVALID_CONTENT_TYPE: { code: 'INVALID_CONTENT_TYPE', status: 415 },
  BACKEND_UNAVAILABLE: { code: 'BACKEND_UNAVAILABLE', status: 502 },
  REFRESH_FAILED: { code: 'REFRESH_FAILED', status: 502 },
  INVALID_READING: { code: 'INVALID_READING', status: 400 },
  KAKAO_NOT_CONFIGURED: { code: 'KAKAO_NOT_CONFIGURED', status: 500 },
} as const satisfies Record<string, BffError>;

export function apiError({ code, status }: BffError) {
  return NextResponse.json(
    { code, status },
    { status, headers: { 'Cache-Control': 'private, no-store' } },
  );
}
