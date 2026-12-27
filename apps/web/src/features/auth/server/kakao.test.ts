// @vitest-environment node
import { NextRequest } from 'next/server';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';

import { finishLogin, startLogin } from './kakao';

const app = 'https://app.example';
const callback = app + '/auth/kakao/callback';
const fetchMock = vi.fn<typeof fetch>();

beforeEach(() => {
  vi.stubEnv('NEXT_PUBLIC_KAKAO_REDIRECT_URI', callback);
  vi.stubEnv('NEXT_PUBLIC_KAKAO_REST_API_KEY', 'client-key');
  vi.stubEnv('BACKEND_API_BASE_URL', 'https://api.example');
  vi.stubGlobal('fetch', fetchMock);
});
afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  vi.useRealTimers();
  fetchMock.mockReset();
});

async function begin(entry: string, returnTo?: string) {
  const params = new URLSearchParams({ entry, reading: 'reading-1' });
  if (returnTo) params.set('returnTo', returnTo);
  const login = await startLogin(new NextRequest(app + '/auth/kakao/login?' + params));
  const location = new URL(login.headers.get('location')!);
  expect(location.origin).toBe('https://kauth.kakao.com');
  expect(location.searchParams.get('redirect_uri')).toBe(callback);
  expect(login.headers.get('set-cookie')).toMatch(/HttpOnly/i);
  const url = new URL(callback);
  url.searchParams.set('code', 'code');
  url.searchParams.set('state', location.searchParams.get('state')!);
  return { url, headers: { cookie: login.headers.get('set-cookie')!.split(';')[0]! } };
}

it.each([
  ['landing', true, '/home'],
  ['landing', false, '/terms'],
  ['notify', true, '/home'],
  ['notify', false, '/towers/new/complete'],
] as const)(
  '%s 진입, 활성 소원 %s이면 %s로 보내고 쿠키로만 인증한다',
  async (entry, hasActiveWish, path) => {
    const { url, headers } = await begin(entry);
    fetchMock
      .mockResolvedValueOnce(
        Response.json({ data: { accessToken: 'access', refreshToken: 'refresh' } }),
      )
      .mockResolvedValueOnce(Response.json({ data: { hasActiveWish, hasSajuProfile: true } }));
    const response = await finishLogin(new NextRequest(url, { headers }));
    expect(fetchMock).toHaveBeenNthCalledWith(
      1,
      'https://api.example/auth/login',
      expect.objectContaining({ method: 'POST' }),
    );
    expect(fetchMock).toHaveBeenNthCalledWith(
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
    const { url, headers } = await begin('notify');
    if (reason === 'cancelled') url.searchParams.set('error', 'access_denied');
    if (reason === 'missing') url.searchParams.delete('code');
    const response = await finishLogin(new NextRequest(url, { headers }));
    expect(response.headers.get('location')).toBe(
      app + '/towers/new/notify?reading=reading-1&loginError=1',
    );
    expect(fetchMock).not.toHaveBeenCalled();
    expect(response.headers.get('set-cookie')).toContain('Max-Age=0');
  },
);

it('온보딩 조회가 실패하면 불완전한 세션을 저장하지 않는다', async () => {
  const { url, headers } = await begin('landing');
  fetchMock
    .mockResolvedValueOnce(
      Response.json({ data: { accessToken: 'access', refreshToken: 'refresh' } }),
    )
    .mockResolvedValueOnce(new Response(null, { status: 504 }));
  const response = await finishLogin(new NextRequest(url, { headers }));
  expect(response.headers.get('location')).toBe(app + '/?loginError=1');
  expect(response.headers.get('set-cookie')).not.toContain('moun-access');
});

const confirmation = '/my?dialog=withdraw';
const tokens = () => Response.json({ data: { accessToken: 'access', refreshToken: 'refresh' } });

it('검증한 복귀 주소가 있으면 일반 로그인 후 온보딩 조회 없이 원래 주소로 돌아간다', async () => {
  const { url, headers } = await begin('landing', confirmation);
  url.searchParams.set('returnTo', 'https://other.example');
  fetchMock.mockResolvedValueOnce(tokens());
  const response = await finishLogin(new NextRequest(url, { headers }));
  expect(fetchMock).toHaveBeenCalledTimes(1);
  const [endpoint, options] = fetchMock.mock.calls[0]!;
  expect(endpoint).toBe('https://api.example/auth/login');
  expect(JSON.parse(String(options?.body)).state).toBe(url.searchParams.get('state'));
  expect(response.headers.get('location')).toBe(app + confirmation);
  expect(response.headers.get('set-cookie')).toContain('moun-access=access');
  expect(response.headers.get('set-cookie')).toContain('Max-Age=0');
});

it.each(['cancelled', 'failed'])(
  '로그인 실패(%s) 시 원래 마이페이지에서 재시도한다',
  async (reason) => {
    const { url, headers } = await begin('landing', confirmation);
    if (reason === 'cancelled') url.searchParams.set('error', 'access_denied');
    fetchMock.mockResolvedValueOnce(new Response(null, { status: 500 }));
    const response = await finishLogin(new NextRequest(url, { headers }));
    expect(fetchMock).toHaveBeenCalledTimes(reason === 'cancelled' ? 0 : 1);
    expect(response.headers.get('location')).toBe(app + confirmation + '&loginError=1');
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
  fetchMock
    .mockResolvedValueOnce(tokens())
    .mockResolvedValueOnce(Response.json({ data: { hasActiveWish: true, hasSajuProfile: true } }));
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
        headers.cookie.split('=')[0] + '=' + (await begin('landing')).headers.cookie.split('=')[1];
    const response = await finishLogin(new NextRequest(url, { headers }));
    expect(response.headers.get('location')).toBe(app + '/?loginError=1');
    expect(response.headers.has('set-cookie')).toBe(false);
    expect(fetchMock).not.toHaveBeenCalled();
  },
);

it('두 탭에서 동시에 로그인해도 각 요청의 복귀 경로와 쿠키를 구분한다', async () => {
  const first = await begin('notify');
  const second = await begin('landing', confirmation);
  const headers = { cookie: first.headers.cookie + '; ' + second.headers.cookie };
  expect(first.url.searchParams.get('state')).not.toBe(second.url.searchParams.get('state'));
  second.url.searchParams.set('error', 'access_denied');
  const cancelled = await finishLogin(new NextRequest(second.url, { headers }));
  expect(cancelled.headers.get('location')).toBe(app + confirmation + '&loginError=1');
  expect(cancelled.headers.get('set-cookie')?.split('=')[0]).toBe(
    second.headers.cookie.split('=')[0],
  );
  first.url.searchParams.set('error', 'access_denied');
  const retry = await finishLogin(new NextRequest(first.url, { headers: first.headers }));
  expect(retry.headers.get('location')).toBe(
    app + '/towers/new/notify?reading=reading-1&loginError=1',
  );
});
