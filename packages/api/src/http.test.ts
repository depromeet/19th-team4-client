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

it('사주 공개 경로만 실서버에 보내고 실패 응답의 필드 오류를 보존한다', async () => {
  vi.stubEnv('NEXT_PUBLIC_SAJU_API_BASE_URL', 'https://saju.example/');
  vi.resetModules();
  const { serverHttp } = await import('./http');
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
    await expect(serverHttp('/saju/analyses/key')).rejects.toMatchObject({
      status: 400,
      code: 'INVALID_INPUT',
      message: '입력을 확인해 주세요.',
      errors: [{ field: 'birthDate', reason: '날짜 형식' }],
    });
    await expect(serverHttp('/me/saju/analysis')).rejects.toMatchObject({ status: 400 });
    expect(fetch.mock.calls).toEqual([
      ['https://saju.example/saju/analyses/key', { credentials: 'omit' }],
      ['/me/saju/analysis', { credentials: 'omit' }],
    ]);
  } finally {
    fetch.mockRestore();
    vi.unstubAllEnvs();
    vi.resetModules();
  }
});

it('보호 API에는 세션 토큰을 보내고 공개 사주 API에는 보내지 않는다', async () => {
  const { serverHttp, setServerAccessTokenProvider } = await import('./http');
  const fetch = vi
    .spyOn(globalThis, 'fetch')
    .mockImplementation(async () => Response.json({ data: {} }));
  setServerAccessTokenProvider(() => 'session-token');
  try {
    await serverHttp('/home');
    await serverHttp('/saju/analyses/key');
    expect(new Headers(fetch.mock.calls[0]?.[1]?.headers).get('Authorization')).toBe(
      'Bearer session-token',
    );
    expect(new Headers(fetch.mock.calls[1]?.[1]?.headers).has('Authorization')).toBe(false);
  } finally {
    setServerAccessTokenProvider(() => null);
    fetch.mockRestore();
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
