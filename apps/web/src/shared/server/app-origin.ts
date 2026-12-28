import type { NextRequest } from 'next/server';

/** APP_ORIGIN에 쉼표로 적은 주소 중 요청이 들어온 주소를, 없으면 첫 번째 주소를 돌려준다. */
export function appOrigin(request?: NextRequest) {
  const urls = process.env.APP_ORIGIN || process.env.NEXT_PUBLIC_KAKAO_REDIRECT_URI;
  if (!urls) return undefined;
  const origins = urls.split(',').map((url) => new URL(url.trim()).origin);
  // nextUrl.origin은 실행 환경에 따라 서버 자신의 주소일 수 있어 Host 헤더로 비교한다.
  const host = request?.headers.get('host');
  return origins.find((origin) => new URL(origin).host === host) ?? origins[0];
}
