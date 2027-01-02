// @vitest-environment node
import { NextRequest } from 'next/server';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { createOAuthHandlers } from './oauth';
import { finishLogin, startLogin, startWithdrawal } from './providers/kakao';

vi.mock('@/shared/apis/mocking', () => ({ isApiMockingEnabled: false }));

describe('OAuth 로그인', () => {
  const app = 'https://app.example';
  const callback = app + '/auth/kakao/callback';
  const confirmation = '/my?dialog=withdraw';

  beforeEach(() => {
    vi.stubEnv('APP_ORIGIN', undefined);
    vi.stubEnv('NEXT_PUBLIC_KAKAO_REDIRECT_URI', callback);
    vi.stubEnv('NEXT_PUBLIC_KAKAO_REST_API_KEY', 'client-key');
    vi.stubEnv('BACKEND_API_BASE_URL', 'https://api.example');
    vi.stubGlobal('fetch', vi.fn<typeof fetch>());
  });
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
    vi.useRealTimers();
  });

  function kakaoCallback(response: Response, prompt: 'login' | null = null) {
    const location = new URL(response.headers.get('location')!);
    expect(response.status).toBe(303);
    expect(location.origin).toBe('https://kauth.kakao.com');
    expect(location.searchParams.get('redirect_uri')).toBe(callback);
    expect(location.searchParams.get('prompt')).toBe(prompt);
    const cookie = response.headers.get('set-cookie')!;
    expect(cookie).toMatch(/HttpOnly/i);
    expect(cookie).toMatch(/SameSite=Lax/i);
    const state = location.searchParams.get('state')!;
    const url = new URL(callback);
    url.search = new URLSearchParams({ state, code: 'code' }).toString();
    return { url, state, headers: { cookie: cookie.split(';')[0]! } };
  }

  async function begin(entry: string, returnTo?: string) {
    const params = new URLSearchParams({ entry });
    if (returnTo) params.set('returnTo', returnTo);
    const login = await startLogin(new NextRequest(app + '/auth/kakao/login?' + params));
    return kakaoCallback(login);
  }

  it.each([
    ['landing', true, '/home'],
    ['landing', false, '/onboarding'],
    ['onboarding', true, '/home'],
    ['onboarding', false, '/saju/analyzing'],
    ['wish', true, '/home'],
    ['wish', false, '/towers/new/complete'],
  ] as const)(
    '%s 진입, 활성 소원 %s이면 %s로 보내고 쿠키로만 인증한다',
    async (entry, hasActiveWish, path) => {
      const { url, headers } = await begin(entry);
      vi.mocked(fetch)
        .mockResolvedValueOnce(
          Response.json({ data: { accessToken: 'access', refreshToken: 'refresh' } }),
        )
        .mockResolvedValueOnce(Response.json({ data: { hasActiveWish, hasSajuProfile: true } }));
      const response = await finishLogin(new NextRequest(url, { headers }));
      expect(fetch).toHaveBeenNthCalledWith(
        1,
        'https://api.example/auth/login',
        expect.objectContaining({ method: 'POST' }),
      );
      expect(fetch).toHaveBeenNthCalledWith(
        2,
        'https://api.example/me/onboarding',
        expect.objectContaining({ headers: { Authorization: 'Bearer access' } }),
      );
      expect(response.status).toBe(303);
      expect(response.headers.get('location')).toBe(app + path);
      expect(await response.text()).toBe('');
      const cookies = response.headers.getSetCookie();
      expect(cookies).toHaveLength(3);
      expect(cookies).toContainEqual(expect.stringContaining('moun-access=access; Path=/;'));
      expect(cookies).toContainEqual(expect.stringContaining('moun-refresh=refresh; Path=/api;'));
      expect(
        cookies.every((s) => /HttpOnly/i.test(s) && /SameSite=Lax/i.test(s) && /Secure/i.test(s)),
      ).toBe(true);
      expect(cookies.some((s) => s.includes('Max-Age=0'))).toBe(true);
    },
  );

  it.each(['cancelled', 'missing'])(
    '인증 실패(%s) 시 토큰을 교환하지 않고 재시도 경로를 복원한다',
    async (reason) => {
      const { url, headers } = await begin('wish');
      if (reason === 'cancelled') url.searchParams.set('error', 'access_denied');
      if (reason === 'missing') url.searchParams.delete('code');
      const response = await finishLogin(new NextRequest(url, { headers }));
      expect(response.headers.get('location')).toBe(app + '/towers/new/complete?loginError=1');
      expect(fetch).not.toHaveBeenCalled();
      expect(response.headers.get('set-cookie')).toContain('Max-Age=0');
    },
  );

  it.each([
    ['landing', '/?sheet=login'],
    ['onboarding', '/onboarding?step=birth-time&sheet=account'],
  ])(
    '%s 시트에서 실패하면 계정 이름을, 취소하면 표시 없이 시트로 돌려보낸다',
    async (entry, path) => {
      const failed = await begin(entry);
      vi.mocked(fetch).mockResolvedValueOnce(new Response(null, { status: 500 }));
      const failure = await finishLogin(new NextRequest(failed.url, { headers: failed.headers }));
      expect(failure.headers.get('location')).toBe(app + path + '&loginError=kakao');

      const cancelled = await begin(entry);
      cancelled.url.searchParams.set('error', 'access_denied');
      const back = await finishLogin(
        new NextRequest(cancelled.url, { headers: cancelled.headers }),
      );
      expect(back.headers.get('location')).toBe(app + path);
    },
  );

  it('온보딩 조회가 실패하면 불완전한 세션을 저장하지 않는다', async () => {
    const { url, headers } = await begin('landing');
    vi.mocked(fetch)
      .mockResolvedValueOnce(
        Response.json({ data: { accessToken: 'access', refreshToken: 'refresh' } }),
      )
      .mockResolvedValueOnce(new Response(null, { status: 504 }));
    const response = await finishLogin(new NextRequest(url, { headers }));
    expect(response.headers.get('location')).toBe(app + '/?sheet=login&loginError=kakao');
    expect(response.headers.get('set-cookie')).not.toContain('moun-access');
  });

  function tokens() {
    return Response.json({ data: { accessToken: 'access', refreshToken: 'refresh' } });
  }

  it('검증한 복귀 주소가 있으면 일반 로그인 후 온보딩 조회 없이 원래 주소로 돌아간다', async () => {
    const { url, headers } = await begin('landing', confirmation);
    url.searchParams.set('returnTo', 'https://other.example');
    vi.mocked(fetch).mockResolvedValueOnce(tokens());
    const response = await finishLogin(new NextRequest(url, { headers }));
    expect(fetch).toHaveBeenCalledTimes(1);
    const [endpoint, options] = vi.mocked(fetch).mock.calls[0]!;
    expect(endpoint).toBe('https://api.example/auth/login');
    expect(JSON.parse(String(options?.body))).toEqual({
      provider: 'KAKAO',
      code: 'code',
      state: url.searchParams.get('state'),
      redirectUri: callback,
    });
    expect(response.headers.get('location')).toBe(app + confirmation);
    expect(response.headers.get('set-cookie')).toContain('moun-access=access');
    expect(response.headers.get('set-cookie')).toContain('Max-Age=0');
  });

  it.each(['/my', '/my/profile', '/my/notices'])('로그인 후 %s로 복귀한다', async (path) => {
    const { url, headers } = await begin('landing', path);
    vi.mocked(fetch).mockResolvedValueOnce(tokens());
    const response = await finishLogin(new NextRequest(url, { headers }));
    expect(response.headers.get('location')).toBe(app + path);
    expect(fetch).toHaveBeenCalledTimes(1);
  });

  it.each(['cancelled', 'failed'])(
    '로그인 실패(%s) 시 로그인 화면에서 복귀 주소를 유지하고 재시도한다',
    async (reason) => {
      const { url, headers } = await begin('landing', confirmation);
      if (reason === 'cancelled') url.searchParams.set('error', 'access_denied');
      vi.mocked(fetch).mockResolvedValueOnce(new Response(null, { status: 500 }));
      const response = await finishLogin(new NextRequest(url, { headers }));
      expect(fetch).toHaveBeenCalledTimes(reason === 'cancelled' ? 0 : 1);
      expect(response.headers.get('location')).toBe(
        app + '/login?returnTo=%2Fmy%3Fdialog%3Dwithdraw&loginError=1',
      );
      expect(response.headers.get('set-cookie')).not.toContain('moun-access');
      expect(response.headers.get('set-cookie')).toContain('Max-Age=0');
    },
  );

  it.each([
    'https://other.example',
    '//other.example',
    '/my?dialog=withdraw&next=1',
    '/auth/kakao/login',
  ])('허용하지 않은 복귀 주소(%s)는 무시하고 기본 분기를 유지한다', async (path) => {
    const { url, headers } = await begin('landing', path);
    vi.mocked(fetch)
      .mockResolvedValueOnce(tokens())
      .mockResolvedValueOnce(
        Response.json({ data: { hasActiveWish: true, hasSajuProfile: true } }),
      );
    const response = await finishLogin(new NextRequest(url, { headers }));
    expect(response.headers.get('location')).toBe(app + '/home');
  });

  it.each(['tampered', 'missing', 'duplicate', 'expired', 'future', 'other-browser', 'wrong-key'])(
    '유효하지 않은 state(%s)로 토큰을 교환하거나 복귀 주소를 사용하지 않는다',
    async (reason) => {
      vi.useFakeTimers();
      const { url, headers } = await begin('landing', confirmation);
      const state = url.searchParams.get('state')!;
      if (reason === 'tampered')
        url.searchParams.set(
          'state',
          state.slice(0, -5) + (state.at(-5) === 'A' ? 'B' : 'A') + state.slice(-4),
        );
      if (reason === 'missing') url.searchParams.delete('state');
      if (reason === 'duplicate') url.searchParams.append('state', state);
      if (reason === 'expired') vi.advanceTimersByTime(601000);
      if (reason === 'future') vi.setSystemTime(Date.now() - 1000);
      if (reason === 'other-browser') headers.cookie = '';
      if (reason === 'wrong-key')
        headers.cookie =
          headers.cookie.split('=')[0] +
          '=' +
          (await begin('landing')).headers.cookie.split('=')[1];
      const response = await finishLogin(new NextRequest(url, { headers }));
      expect(response.headers.get('location')).toBe(app + '/?sheet=login&loginError=kakao');
      expect(response.headers.has('set-cookie')).toBe(false);
      expect(fetch).not.toHaveBeenCalled();
    },
  );

  it('두 탭에서 동시에 로그인해도 각 요청의 복귀 경로와 쿠키를 구분한다', async () => {
    const first = await begin('wish');
    const second = await begin('landing', confirmation);
    const headers = { cookie: first.headers.cookie + '; ' + second.headers.cookie };
    expect(first.url.searchParams.get('state')).not.toBe(second.url.searchParams.get('state'));
    second.url.searchParams.set('error', 'access_denied');
    const cancelled = await finishLogin(new NextRequest(second.url, { headers }));
    expect(cancelled.headers.get('location')).toBe(
      app + '/login?returnTo=%2Fmy%3Fdialog%3Dwithdraw&loginError=1',
    );
    expect(cancelled.headers.get('set-cookie')?.split('=')[0]).toBe(
      second.headers.cookie.split('=')[0],
    );
    first.url.searchParams.set('error', 'access_denied');
    const retry = await finishLogin(new NextRequest(first.url, { headers: first.headers }));
    expect(retry.headers.get('location')).toBe(app + '/towers/new/complete?loginError=1');
  });

  it.each([app, 'https://old.example'])(
    '웹 주소가 여러 개면 로그인을 시작한 주소(%s)의 콜백으로 돌아온다',
    async (origin) => {
      vi.stubEnv('APP_ORIGIN', app + ',https://old.example');
      const { host } = new URL(origin);
      const login = await startLogin(
        new NextRequest(origin + '/auth/kakao/login', { headers: { host } }),
      );
      const authorize = new URL(login.headers.get('location')!);
      const redirectUri = origin + '/auth/kakao/callback';
      expect(authorize.searchParams.get('redirect_uri')).toBe(redirectUri);

      vi.mocked(fetch)
        .mockResolvedValueOnce(tokens())
        .mockResolvedValueOnce(
          Response.json({ data: { hasActiveWish: true, hasSajuProfile: true } }),
        );
      const state = authorize.searchParams.get('state')!;
      const response = await finishLogin(
        new NextRequest(`${redirectUri}?${new URLSearchParams({ code: 'code', state })}`, {
          headers: { host, cookie: login.headers.get('set-cookie')!.split(';')[0]! },
        }),
      );
      expect(JSON.parse(String(vi.mocked(fetch).mock.calls[0]![1]?.body))).toMatchObject({
        redirectUri,
      });
      expect(response.headers.get('location')).toBe(origin + '/home');
    },
  );

  it('제공자 설정이 없으면 외부 인증 요청을 시작하지 않는다', async () => {
    vi.stubEnv('NEXT_PUBLIC_KAKAO_REST_API_KEY', undefined);
    const response = await startLogin(new NextRequest(app + '/auth/kakao/login'));
    expect(response.status).toBe(500);
    expect(response.headers.has('set-cookie')).toBe(false);
    expect(response.headers.has('location')).toBe(false);
    expect(fetch).not.toHaveBeenCalled();
  });

  it('다른 콜백으로 복사한 state는 쿠키가 일치해도 사용할 수 없다', async () => {
    const { url, headers } = await begin('landing', confirmation);
    vi.stubEnv('NEXT_PUBLIC_KAKAO_REDIRECT_URI', app + '/auth/other/callback');
    const response = await finishLogin(
      new NextRequest(app + '/auth/other/callback' + url.search, { headers }),
    );
    expect(response.headers.get('location')).toBe(app + '/?sheet=login&loginError=kakao');
    expect(fetch).not.toHaveBeenCalled();
  });

  it('제공자가 인가 주소와 콜백 파라미터를 구성해도 같은 세션 발급과 복귀 처리를 사용한다', async () => {
    const redirectUri = app + '/auth/test/callback';
    const handlers = createOAuthHandlers(() => ({
      provider: 'KAKAO',
      method: 'POST',
      redirectUri,
      authorize: (state) => new URL('https://provider.example/authorize?context=' + state),
      callbackParams: async (request) => new URLSearchParams(await request.text()),
    }));
    const start = await handlers.startLogin(
      new NextRequest(app + '/auth/test/login?returnTo=' + encodeURIComponent(confirmation)),
    );
    const state = new URL(start.headers.get('location')!).searchParams.get('context')!;
    expect(start.headers.get('set-cookie')).toContain('Path=/auth/test/callback;');
    expect(start.headers.get('set-cookie')).toMatch(/SameSite=None/i);
    expect(start.headers.get('set-cookie')).toContain('Secure');
    expect((await handlers.finishLogin(new NextRequest(redirectUri))).status).toBe(405);
    const cookie = start.headers.get('set-cookie')!.split(';')[0]!;
    vi.mocked(fetch).mockResolvedValueOnce(tokens());
    const response = await handlers.finishLogin(
      new NextRequest(redirectUri, {
        method: 'POST',
        headers: { cookie },
        body: new URLSearchParams({ code: 'test-code', state }),
      }),
    );
    expect(response.headers.get('location')).toBe(app + confirmation);
    expect(response.headers.get('set-cookie')).toContain('moun-access=access');
    expect(JSON.parse(String(vi.mocked(fetch).mock.calls[0]![1]?.body))).toMatchObject({
      redirectUri,
      code: 'test-code',
      state,
    });
  });

  describe('카카오 회원 탈퇴', () => {
    function start(origin = app) {
      return startWithdrawal(
        new NextRequest(app + '/auth/withdrawal', {
          method: 'POST',
          headers: { origin, cookie: 'moun-access=access' },
        }),
      );
    }

    async function reauthenticate(token = 'access') {
      vi.mocked(fetch).mockResolvedValueOnce(Response.json({ data: { provider: 'KAKAO' } }));
      const { url, state, headers } = kakaoCallback(await start(), 'login');
      headers.cookie += '; moun-access=' + token;
      return { url, state, finish: () => finishLogin(new NextRequest(url, { headers })) };
    }

    it('다른 출처나 가입 수단으로는 재인증을 시작하지 않는다', async () => {
      expect((await start('https://other.example')).status).toBe(403);
      expect(fetch).not.toHaveBeenCalled();
      vi.mocked(fetch).mockResolvedValueOnce(Response.json({ data: { provider: 'NAVER' } }));
      expect((await start()).headers.get('location')).toBe(
        app + confirmation + '&withdrawalError=failed',
      );
      expect(fetch).toHaveBeenCalledTimes(1);
    });

    it('일반 로그인 URL에 entry=withdraw를 붙여도 탈퇴를 요청하지 않는다', async () => {
      const { url, headers } = await begin('withdraw', confirmation);
      vi.mocked(fetch).mockResolvedValueOnce(tokens());
      await finishLogin(new NextRequest(url, { headers }));
      expect(fetch).toHaveBeenCalledTimes(1);
      expect(fetch).toHaveBeenCalledWith('https://api.example/auth/login', expect.anything());
    });

    it('기존 세션과 새 인가 코드로 한 번만 탈퇴하고 세션과 state를 지운다', async () => {
      const { url, state, finish } = await reauthenticate();
      vi.mocked(fetch).mockResolvedValueOnce(new Response(null, { status: 204 }));
      const response = await finish();
      const calls = vi.mocked(fetch).mock.calls;
      expect(calls.map(([path, init]) => [path, init?.method ?? 'GET'])).toEqual([
        ['https://api.example/me', 'GET'],
        ['https://api.example/me', 'DELETE'],
      ]);
      for (const [, init] of calls)
        expect(init?.headers).toMatchObject({ Authorization: 'Bearer access' });
      expect(JSON.parse(String(calls[1]![1]?.body))).toEqual({
        provider: 'KAKAO',
        code: 'code',
        state,
        redirectUri: callback,
      });
      expect(response.headers.get('location')).toBe(app + '/');
      const cookies = response.headers.getSetCookie();
      expect(cookies).toHaveLength(3);
      expect(cookies.every((cookie) => cookie.includes('Max-Age=0'))).toBe(true);
      expect(cookies).toContainEqual(expect.stringContaining('moun-access=; Path=/;'));
      expect(cookies).toContainEqual(expect.stringContaining('moun-refresh=; Path=/api;'));
      await finishLogin(new NextRequest(url));
      expect(fetch).toHaveBeenCalledTimes(2);
    });

    const retry = app + confirmation + '&withdrawalError=failed';
    const login = app + '/login?returnTo=' + encodeURIComponent(confirmation);

    it.each([
      ['cancel', 'access', app + '/my'],
      ['changed', 'other', retry],
      ['expired', '', login],
      ['tampered', 'access', app + '/?sheet=login&loginError=kakao'],
      ['duplicate', 'access', retry],
    ] as const)('%s 상태에서 삭제를 요청하지 않는다', async (reason, token, destination) => {
      const { url, finish } = await reauthenticate(token);
      if (reason === 'cancel') url.searchParams.set('error', 'access_denied');
      if (reason === 'tampered') url.searchParams.set('state', 'invalid');
      if (reason === 'duplicate') url.searchParams.append('code', 'duplicate');
      const response = await finish();
      expect(fetch).toHaveBeenCalledTimes(1);
      expect(response.cookies.has('moun-access')).toBe(false);
      expect(response.headers.get('location')).toBe(destination);
    });

    it.each([
      [202, retry],
      [400, retry],
      [401, login],
      [403, app + confirmation + '&withdrawalError=mismatch'],
      [503, retry],
    ] as const)(
      '%i 응답에서는 자동 재시도하거나 세션을 지우지 않는다',
      async (status, destination) => {
        const { finish } = await reauthenticate();
        vi.mocked(fetch).mockResolvedValueOnce(new Response(null, { status }));
        const response = await finish();
        expect(response.headers.get('location')).toBe(destination);
        expect(response.headers.getSetCookie()).toEqual([
          expect.stringMatching(/moun-oauth-.*Max-Age=0/),
        ]);
        expect(fetch).toHaveBeenCalledTimes(2);
      },
    );
  });
});
