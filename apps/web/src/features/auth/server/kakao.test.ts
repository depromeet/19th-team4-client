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

function begin(entry: string) {
  const login = startLogin(
    new NextRequest(app + '/auth/kakao/login?entry=' + entry + '&reading=reading-1'),
  );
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
    const { url, headers } = begin(entry);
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

it.each(['mismatch', 'expired', 'cancelled', 'missing'])(
  '인증 실패(%s) 시 토큰을 교환하지 않고 재시도 경로를 복원한다',
  async (reason) => {
    vi.useFakeTimers();
    const { url, headers } = begin('notify');
    if (reason === 'mismatch') url.searchParams.set('state', 'other');
    if (reason === 'expired') vi.advanceTimersByTime(601000);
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
  const { url, headers } = begin('landing');
  fetchMock
    .mockResolvedValueOnce(
      Response.json({ data: { accessToken: 'access', refreshToken: 'refresh' } }),
    )
    .mockResolvedValueOnce(new Response(null, { status: 504 }));
  const response = await finishLogin(new NextRequest(url, { headers }));
  expect(response.headers.get('location')).toBe(app + '/?loginError=1');
  expect(response.headers.get('set-cookie')).not.toContain('moun-access');
});

it('탈퇴 진입은 기존 회원만 인증하고 온보딩 조회 없이 확인 창으로 보낸다', async () => {
  const { url, headers } = begin('withdraw');
  fetchMock.mockResolvedValueOnce(
    Response.json({ data: { accessToken: 'access', refreshToken: 'refresh' } }),
  );
  const response = await finishLogin(new NextRequest(url, { headers }));
  expect(fetchMock).toHaveBeenCalledTimes(1);
  expect(fetchMock).toHaveBeenCalledWith(
    'https://api.example/auth/login/existing',
    expect.objectContaining({ method: 'POST' }),
  );
  expect(response.headers.get('location')).toBe(app + '/my?dialog=withdraw');
  expect(response.headers.get('set-cookie')).toContain('moun-access=access');
});

it.each(['cancelled', 'unregistered', 'failed'])(
  '탈퇴 로그인 실패(%s) 시 공개 안내로 돌아간다',
  async (reason) => {
    const { url, headers } = begin('withdraw');
    if (reason === 'cancelled') url.searchParams.set('error', 'access_denied');
    fetchMock.mockResolvedValueOnce(
      reason === 'unregistered'
        ? Response.json({ code: 'MEMBER_NOT_FOUND' }, { status: 404 })
        : new Response(null, { status: 500 }),
    );
    const response = await finishLogin(new NextRequest(url, { headers }));
    expect(fetchMock).toHaveBeenCalledTimes(reason === 'cancelled' ? 0 : 1);
    expect(response.headers.get('location')).toBe(
      app + '/terms/withdrawal?loginError=' + (reason === 'unregistered' ? 'unregistered' : '1'),
    );
    expect(response.headers.get('set-cookie')).not.toContain('moun-access');
  },
);
