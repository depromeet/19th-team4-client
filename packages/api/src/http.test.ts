import { http as mswHttp, HttpResponse } from 'msw';
import { setupServer } from 'msw/node';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';

import { ApiError, http } from './http';

const server = setupServer(
  mswHttp.get('*/json', () => HttpResponse.json({ ok: true })),
  mswHttp.get('*/empty', () => new HttpResponse(null, { status: 200 })),
  mswHttp.get('*/html', () => HttpResponse.text('<html>login</html>')),
  mswHttp.delete('*/no-content', () => new HttpResponse(null, { status: 204 })),
  mswHttp.get('*/problem', () =>
    HttpResponse.json({ status: 404, code: 'NOPE', detail: '없어요.' }, { status: 404 }),
  ),
);
beforeAll(() => server.listen({ onUnhandledFrame: 'error' }));
afterAll(() => server.close());

describe('http', () => {
  it('JSON 본문을 돌려준다', async () => {
    expect(await http('/json')).toEqual({ ok: true });
  });

  it('204 는 본문 없이 성공한다', async () => {
    await expect(http('/no-content', { method: 'DELETE' })).resolves.toBeUndefined();
  });

  it('2xx 인데 본문이 없거나 JSON 이 아니면 INVALID_RESPONSE 로 실패한다', async () => {
    await expect(http('/empty')).rejects.toMatchObject({ code: 'INVALID_RESPONSE' });
    await expect(http('/html')).rejects.toMatchObject({ code: 'INVALID_RESPONSE' });
  });

  it('실패 응답은 Problem Details 를 담은 ApiError 다', async () => {
    const error = await http('/problem').catch((e: unknown) => e);
    expect(error).toBeInstanceOf(ApiError);
    expect(error).toMatchObject({ status: 404, code: 'NOPE', message: '없어요.' });
  });
});

it('공개 요청은 백엔드로 직접 보내고 인증 헤더와 쿠키를 제외한다', async () => {
  vi.stubEnv('NEXT_PUBLIC_BACKEND_API_BASE_URL', 'https://api.example/');
  vi.resetModules();
  const { publicHttp } = await import('./http');
  const fetch = vi.spyOn(globalThis, 'fetch').mockImplementation(async () => Response.json({}));
  try {
    await publicHttp('/notices', {
      credentials: 'include',
      headers: { authorization: 'Bearer token', Accept: 'application/json' },
    });
    const [url, init] = fetch.mock.calls[0]!;
    expect(url).toBe('https://api.example/notices');
    expect(init?.credentials).toBe('omit');
    const headers = new Headers(init?.headers);
    expect(headers.has('Authorization')).toBe(false);
    expect(headers.get('Accept')).toBe('application/json');
  } finally {
    fetch.mockRestore();
    vi.unstubAllEnvs();
    vi.resetModules();
  }
});

it('공개 사주 요청은 사주 서버로 보내고 실패 응답의 필드 오류를 보존한다', async () => {
  vi.stubEnv('NEXT_PUBLIC_SAJU_API_BASE_URL', 'https://saju.example/');
  vi.resetModules();
  const { serverHttp, publicSajuHttp } = await import('./http');
  const fetch = vi.spyOn(globalThis, 'fetch').mockImplementation(async () =>
    Response.json(
      {
        status: 400,
        code: 'INVALID_INPUT',
        message: '입력을 확인해 주세요.',
        errors: [{ field: 'birthDate', reason: '날짜 형식' }],
      },
      { status: 400 },
    ),
  );
  try {
    await expect(publicSajuHttp('/saju/analyses/key')).rejects.toMatchObject({
      status: 400,
      code: 'INVALID_INPUT',
      message: '입력을 확인해 주세요.',
      errors: [{ field: 'birthDate', reason: '날짜 형식' }],
    });
    await expect(serverHttp('/me/saju/analysis')).rejects.toMatchObject({ status: 400 });
    expect(fetch.mock.calls).toEqual([
      ['https://saju.example/saju/analyses/key', { credentials: 'omit', headers: new Headers() }],
      ['/api/me/saju/analysis', { credentials: 'same-origin' }],
    ]);
  } finally {
    fetch.mockRestore();
    vi.unstubAllEnvs();
    vi.resetModules();
  }
});

it('Orval은 보호 API만 쿠키 프록시로 보내고 토큰을 직접 전달하지 않는다', async () => {
  const { getHome, getSajuAnalysis, stackStone } = await import('./server');
  const fetch = vi
    .spyOn(globalThis, 'fetch')
    .mockImplementation(async () => Response.json({ data: {} }));
  try {
    await getHome();
    await stackStone(2);
    await getSajuAnalysis('key');
    expect(fetch.mock.calls.map(([url, init]) => [url, init?.credentials])).toEqual([
      ['/api/home', 'same-origin'],
      ['/api/stones/2/stack', 'same-origin'],
      ['/saju/analyses/key', 'omit'],
    ]);
    expect(
      fetch.mock.calls.every(([, init]) => !new Headers(init?.headers).has('authorization')),
    ).toBe(true);
  } finally {
    fetch.mockRestore();
  }
});

it('동시에 만료된 요청은 세션을 한 번 갱신한 후 각각 한 번만 재시도한다', async () => {
  const { serverHttp } = await import('./http');
  vi.stubGlobal('window', {});
  const expired = () => Response.json({ code: 'INVALID_ACCESS_TOKEN' }, { status: 401 });
  const fetch = vi
    .spyOn(globalThis, 'fetch')
    .mockResolvedValueOnce(expired())
    .mockResolvedValueOnce(expired())
    .mockResolvedValueOnce(new Response(null, { status: 204 }))
    .mockResolvedValueOnce(Response.json({ ok: true }))
    .mockResolvedValueOnce(Response.json({ ok: true }));
  try {
    await Promise.all([serverHttp('/home'), serverHttp('/fortunes/today')]);
    expect(fetch.mock.calls.map(([url]) => url)).toEqual([
      '/api/home',
      '/api/fortunes/today',
      '/api/auth/refresh',
      '/api/home',
      '/api/fortunes/today',
    ]);
  } finally {
    fetch.mockRestore();
    vi.unstubAllGlobals();
  }
});

it('갱신 서버가 일시적으로 실패하면 로그인 이동 대신 다시 시도할 수 있게 한다', async () => {
  const { serverHttp } = await import('./http');
  vi.stubGlobal('window', {});
  const fetch = vi
    .spyOn(globalThis, 'fetch')
    .mockResolvedValueOnce(Response.json({ code: 'INVALID_ACCESS_TOKEN' }, { status: 401 }))
    .mockResolvedValueOnce(Response.json({ code: 'REFRESH_FAILED' }, { status: 502 }));
  try {
    await expect(serverHttp('/home')).rejects.toMatchObject({ status: 502 });
  } finally {
    fetch.mockRestore();
    vi.unstubAllGlobals();
  }
});

it('로그인 PR의 서버 주소를 보호 API 요청에도 사용한다', async () => {
  vi.stubEnv('NEXT_PUBLIC_BACKEND_API_BASE_URL', '');
  vi.stubEnv('NEXT_PUBLIC_AUTH_API_BASE_URL', 'https://auth.example/');
  vi.resetModules();
  const { serverHttp, setServerAccessTokenProvider } = await import('./http');
  const fetch = vi
    .spyOn(globalThis, 'fetch')
    .mockImplementation(async () => Response.json({ data: {} }));
  setServerAccessTokenProvider(() => 'session-token');
  try {
    await serverHttp('/home');
    expect(fetch.mock.calls[0]?.[0]).toBe('https://auth.example/home');
    expect(new Headers(fetch.mock.calls[0]?.[1]?.headers).get('Authorization')).toBe(
      'Bearer session-token',
    );
  } finally {
    fetch.mockRestore();
    vi.unstubAllEnvs();
    vi.resetModules();
  }
});
