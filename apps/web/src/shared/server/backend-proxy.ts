import { proxyRoutes, publicRoutes } from '@moun/api/proxy-routes';
import { type NextRequest, NextResponse } from 'next/server';

import { BFF_ERRORS, apiError, backendFetch, isSameOrigin } from './backend';
import { ACCESS, setSession } from './session';

/** OpenAPI에 있는 경로와 메서드만 전달한다. 액세스 토큰은 인증이 필요한 요청에만 싣는다. */
export async function proxyBackend(
  request: NextRequest,
  context: { params: Promise<{ path: string[] }> },
) {
  const { path } = await context.params;
  const method = request.method;

  if (method !== 'GET' && method !== 'POST' && method !== 'PUT' && method !== 'DELETE')
    return apiError(BFF_ERRORS.METHOD_NOT_ALLOWED);

  const resource = path.join('/');
  const isPublic = publicRoutes[method].test(resource);
  if (
    path.some((segment) => segment.includes('/')) ||
    !(isPublic || proxyRoutes[method].test(resource))
  )
    return apiError(BFF_ERRORS.NOT_FOUND);

  if (method !== 'GET' && !isSameOrigin(request)) return apiError(BFF_ERRORS.INVALID_ORIGIN);

  const headers = new Headers();
  if (!isPublic) {
    const token = request.cookies.get(ACCESS)?.value;
    if (!token) return apiError(BFF_ERRORS.MISSING_ACCESS_TOKEN);
    headers.set('Authorization', 'Bearer ' + token);
  }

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
      // 202처럼 처리가 끝나지 않은 응답에서는 세션을 유지한다.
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
