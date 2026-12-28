// @vitest-environment node
import { NextRequest } from 'next/server';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';

import { POST as refresh } from '@/app/api/auth/refresh/route';
import { POST as logout } from '@/app/api/v1/auth/logout/route';

import { proxyBackend } from '@/shared/server/backend-proxy';

const app = 'https://app.example';
const fetchMock = vi.fn<typeof fetch>();
const headers = {
  origin: app,
  cookie: 'moun-access=access; moun-refresh=refresh; unrelated=abc',
  authorization: 'Bearer forged',
};

beforeEach(() => {
  vi.stubEnv('APP_ORIGIN', undefined);
  vi.stubEnv('NEXT_PUBLIC_KAKAO_REDIRECT_URI', app + '/auth/kakao/callback');
  vi.stubEnv('BACKEND_API_BASE_URL', 'https://api.example');
  vi.stubGlobal('fetch', fetchMock);
});
afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  fetchMock.mockReset();
});

function proxy(path: string, init: Pick<RequestInit, 'method' | 'body' | 'headers'> = {}) {
  return proxyBackend(new NextRequest(app + '/api/' + path + '?page=2', { headers, ...init }), {
    params: Promise.resolve({ path: path.split('/') }),
  });
}

it('쿠키에서 읽은 토큰만 전달하고 요청 본문과 응답 상태, 쿼리를 보존한다', async () => {
  fetchMock.mockResolvedValueOnce(
    Response.json(
      { code: 'WISH_ALREADY_EXISTS' },
      { status: 409, headers: { 'set-cookie': 'unexpected=1' } },
    ),
  );
  const response = await proxy('wishes', {
    method: 'POST',
    headers: { ...headers, 'content-type': 'application/json' },
    body: '{"content":"소원"}',
  });
  const [url, options] = fetchMock.mock.calls[0]!;
  expect(url).toBe('https://api.example/wishes?page=2');
  expect(options?.method).toBe('POST');
  expect(new Headers(options?.headers).get('Authorization')).toBe('Bearer access');
  expect(new Headers(options?.headers).has('cookie')).toBe(false);
  expect(new TextDecoder().decode(options?.body as ArrayBuffer)).toBe('{"content":"소원"}');
  expect(response.status).toBe(409);
  expect(response.headers.has('set-cookie')).toBe(false);
  expect(await response.json()).toEqual({ code: 'WISH_ALREADY_EXISTS' });
});

it('세션 없는 요청, 인증 API 우회, 허용되지 않은 경로와 외부 출처 쓰기를 거부한다', async () => {
  const missingToken = await proxy('home', { headers: {} });
  expect(missingToken.status).toBe(401);
  expect(await missingToken.json()).toEqual({ code: 'MISSING_ACCESS_TOKEN', status: 401 });
  expect(missingToken.headers.get('cache-control')).toBe('private, no-store');

  expect((await proxy('auth/login', { method: 'POST' })).status).toBe(404);
  expect((await proxy('saju/analyses/reading-1')).status).toBe(404);
  expect((await proxy('home', { method: 'POST' })).status).toBe(404);
  expect((await proxy('error')).status).toBe(404);
  expect((await proxy('stones/abc')).status).toBe(404);
  expect(
    (
      await proxy('stones/2/stack', {
        method: 'POST',
        headers: { ...headers, origin: 'https://other.example' },
      })
    ).status,
  ).toBe(403);
  expect(fetchMock).not.toHaveBeenCalled();
});

it('서버 주소가 없으면 요청을 보내지 않는다', async () => {
  vi.stubEnv('BACKEND_API_BASE_URL', undefined);

  const response = await proxy('home');
  expect(response.status).toBe(502);
  expect(await response.json()).toEqual({ code: 'BACKEND_UNAVAILABLE', status: 502 });
  expect(fetchMock).not.toHaveBeenCalled();
});

it('공개 사주 요청은 로그인 없이 전달하고 토큰과 브라우저 출처를 싣지 않는다', async () => {
  fetchMock.mockImplementation(async () => Response.json({ data: null }, { status: 202 }));
  const post = { method: 'POST', body: '{"name":"하늘"}' };
  const json = { 'content-type': 'application/json' };

  const anonymous = await proxy('saju/analyses', { ...post, headers: { origin: app, ...json } });
  expect(anonymous.status).toBe(202);
  await proxy('saju/analyses', { ...post, headers: { ...headers, ...json } });
  for (const [url, options] of fetchMock.mock.calls) {
    expect(url).toBe('https://api.example/saju/analyses?page=2');
    expect([...new Headers(options?.headers)]).toEqual([['content-type', 'application/json']]);
  }

  fetchMock.mockClear();
  const foreign = { origin: 'https://other.example', ...json };
  expect((await proxy('saju/analyses', { ...post, headers: foreign })).status).toBe(403);
  expect(fetchMock).not.toHaveBeenCalled();
});

it('토큰을 응답 본문에 노출하지 않고 갱신 및 로그아웃한다', async () => {
  fetchMock
    .mockResolvedValueOnce(Response.json({ data: { accessToken: 'new', refreshToken: 'rotated' } }))
    .mockResolvedValueOnce(new Response(null, { status: 204 }));
  const renewed = await refresh(
    new NextRequest(app + '/api/auth/refresh', { method: 'POST', headers }),
  );
  expect(renewed.status).toBe(204);
  expect(renewed.headers.get('set-cookie')).toContain('moun-access=new; Path=/;');
  expect(renewed.headers.get('set-cookie')).toContain('moun-refresh=rotated; Path=/api;');
  const ended = await logout(
    new NextRequest(app + '/api/v1/auth/logout', { method: 'POST', headers }),
  );
  expectExpiredSession(ended);
  expect(fetchMock.mock.calls.map(([url]) => url)).toEqual([
    'https://api.example/auth/refresh',
    'https://api.example/auth/logout',
  ]);
  expect(fetchMock.mock.calls[1]?.[1]?.body).toBe('{"refreshToken":"refresh"}');
});

it('본문 없는 돌 쌓기 요청은 Content-Type 없이 전달한다', async () => {
  fetchMock.mockResolvedValueOnce(new Response(null, { status: 204 }));
  const response = await proxy('stones/2/stack', { method: 'POST', body: new ArrayBuffer(0) });
  expect(response.status).toBe(204);
  expect(fetchMock).toHaveBeenCalledWith(
    'https://api.example/stones/2/stack?page=2',
    expect.objectContaining({ method: 'POST', body: undefined }),
  );
});

it('세션 갱신이 거절되면 두 쿠키를 각각 원래 경로에서 지운다', async () => {
  fetchMock.mockResolvedValueOnce(new Response(null, { status: 401 }));
  const response = await refresh(
    new NextRequest(app + '/api/auth/refresh', { method: 'POST', headers }),
  );
  expect(response.status).toBe(401);
  expect(await response.json()).toEqual({ code: 'REFRESH_FAILED' });
  expectExpiredSession(response);
});

function expectExpiredSession(response: Response) {
  const cookies = response.headers.getSetCookie();
  expect(cookies).toHaveLength(2);
  expect(cookies).toContainEqual(expect.stringContaining('moun-access=; Path=/;'));
  expect(cookies).toContainEqual(expect.stringContaining('moun-refresh=; Path=/api;'));
  expect(cookies.every((value) => value.includes('Max-Age=0'))).toBe(true);
}

it('본인 계정 탈퇴에 성공했을 때만 두 세션 쿠키를 지운다', async () => {
  const method = 'DELETE';
  expect((await proxy('home', { method })).status).toBe(404);
  expect((await proxy('me', { method, headers: { origin: app } })).status).toBe(401);
  expect(
    (await proxy('me', { method, headers: { ...headers, origin: 'https://other.example' } }))
      .status,
  ).toBe(403);
  expect(fetchMock).not.toHaveBeenCalled();

  fetchMock
    .mockResolvedValueOnce(Response.json({ pending: true }, { status: 202 }))
    .mockResolvedValueOnce(Response.json({ code: 'FAILED' }, { status: 500 }))
    .mockResolvedValueOnce(new Response(null, { status: 204 }));
  const unexpected = await proxy('me', { method });
  expect(unexpected.status).toBe(502);
  expect(unexpected.headers.has('set-cookie')).toBe(false);
  const failed = await proxy('me', { method });
  expect(failed.status).toBe(500);
  expect(failed.headers.has('set-cookie')).toBe(false);
  const success = await proxy('me', { method });
  expect(fetchMock).toHaveBeenCalledWith(
    'https://api.example/me?page=2',
    expect.objectContaining({ method }),
  );
  expect(success.status).toBe(204);
  expectExpiredSession(success);
});

it('웹 origin이 설정되면 카카오 콜백 주소와 독립적으로 쓰기 요청의 출처를 확인한다', async () => {
  vi.stubEnv('APP_ORIGIN', app);
  vi.stubEnv('NEXT_PUBLIC_KAKAO_REDIRECT_URI', undefined);
  fetchMock.mockResolvedValueOnce(new Response(null, { status: 204 }));
  const response = await proxy('me', { method: 'DELETE' });
  expect(response.status).toBe(204);
  expectExpiredSession(response);
  vi.stubEnv('APP_ORIGIN', 'https://other.example');
  expect((await proxy('me', { method: 'DELETE' })).status).toBe(403);
  expect(fetchMock).toHaveBeenCalledTimes(1);
});

it('웹 주소가 여러 개면 요청이 들어온 주소와 같은 출처의 쓰기만 허용한다', async () => {
  const old = 'https://old.example';
  vi.stubEnv('APP_ORIGIN', `${app}, ${old}`);
  fetchMock.mockImplementation(async () => new Response(null, { status: 204 }));
  const stack = (host: string, origin: string) =>
    proxyBackend(
      new NextRequest(host + '/api/stones/2/stack', {
        method: 'POST',
        headers: { ...headers, origin, host: new URL(host).host },
      }),
      { params: Promise.resolve({ path: ['stones', '2', 'stack'] }) },
    );
  expect((await stack(app, app)).status).toBe(204);
  expect((await stack(old, old)).status).toBe(204);
  expect((await stack(app, old)).status).toBe(403);
  expect((await stack(old, app)).status).toBe(403);
});

it('웹 주소 설정이 비어 있으면 요청 주소와 같은 출처의 쓰기를 허용한다', async () => {
  vi.stubEnv('APP_ORIGIN', '');
  vi.stubEnv('NEXT_PUBLIC_KAKAO_REDIRECT_URI', '');
  fetchMock.mockResolvedValueOnce(new Response(null, { status: 204 }));
  expect((await proxy('stones/2/stack', { method: 'POST' })).status).toBe(204);
});
