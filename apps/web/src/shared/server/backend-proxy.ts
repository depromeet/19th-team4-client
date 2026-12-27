import { proxyRoutes } from '@moun/api/proxy-routes';
import { type NextRequest, NextResponse } from 'next/server';

import { BFF_ERRORS, apiError, backendFetch, isSameOrigin } from './backend';
import { ACCESS, setSession } from './session';

/**
 * Orval이 생성한 proxyRoutes로 /api/[...path] 요청의 HTTP 메서드와 경로를 검사한다.
 * 허용된 요청에만 HttpOnly 쿠키의 액세스 토큰을 Authorization 헤더에 담아 백엔드로 전달한다.
 * 백엔드의 응답 상태와 본문은 그대로 반환한다.
 */
export async function proxyBackend(
  request: NextRequest,
  context: { params: Promise<{ path: string[] }> },
) {
  const { path } = await context.params;
  const method = request.method;

  if (method !== 'GET' && method !== 'POST' && method !== 'PUT' && method !== 'DELETE')
    return apiError(BFF_ERRORS.METHOD_NOT_ALLOWED);

  const resource = path.join('/');
  if (path.some((segment) => segment.includes('/')) || !proxyRoutes[method].test(resource))
    return apiError(BFF_ERRORS.NOT_FOUND);

  if (method !== 'GET' && !isSameOrigin(request)) return apiError(BFF_ERRORS.INVALID_ORIGIN);

  const token = request.cookies.get(ACCESS)?.value;
  if (!token) return apiError(BFF_ERRORS.MISSING_ACCESS_TOKEN);

  const headers = new Headers({ Authorization: 'Bearer ' + token });

  // 런타임에 따라 본문 없는 돌 쌓기 POST도 빈 스트림으로 들어온다.
  const body = request.body ? await request.arrayBuffer() : undefined;
  if (body?.byteLength) {
    if (request.headers.get('content-type')?.split(';')[0]?.trim() !== 'application/json')
      return apiError(BFF_ERRORS.INVALID_CONTENT_TYPE);

    headers.set('Content-Type', 'application/json');
  }

  try {
    const upstream = await backendFetch('/' + resource + request.nextUrl.search, {
      method,
      headers,
      body: body?.byteLength ? body : undefined,
      signal: request.signal,
    });

    if (method === 'DELETE' && resource === 'me' && upstream.ok) {
      // 계약과 다른 2xx 응답을 삭제 완료로 표시하지 않는다.
      if (upstream.status !== 204) return apiError(BFF_ERRORS.BACKEND_UNAVAILABLE);
      const response = new NextResponse(null, {
        status: 204,
        headers: { 'Cache-Control': 'private, no-store' },
      });
      setSession(response, null);
      return response;
    }

    return new Response(upstream.body, {
      status: upstream.status,
      headers: { 'Content-Type': 'application/json', 'Cache-Control': 'private, no-store' },
    });
  } catch {
    return apiError(BFF_ERRORS.BACKEND_UNAVAILABLE);
  }
}
