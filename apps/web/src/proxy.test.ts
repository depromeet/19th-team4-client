// @vitest-environment node
import { unstable_doesMiddlewareMatch } from 'next/experimental/testing/server';
import { NextRequest } from 'next/server';
import { expect, it } from 'vitest';

import { config, proxy } from './proxy';

const origin = 'https://app.example';

it('액세스 쿠키가 있으면 랜딩에서 쿼리 없이 홈으로 이동한다', () => {
  const url = origin + '/?loginError=1';
  expect(unstable_doesMiddlewareMatch({ config, url })).toBe(true);
  const response = proxy(new NextRequest(url, { headers: { cookie: 'moun-access=access' } }));
  expect(response.status).toBe(307);
  expect(response.headers.get('location')).toBe(origin + '/home');
  expect(response.headers.get('cache-control')).toContain('no-store');
});

it.each(['', 'moun-access=', 'moun-refresh=refresh'])(
  '액세스 쿠키가 없으면 랜딩에 머문다 (%s)',
  (cookie) => {
    const response = proxy(new NextRequest(origin + '/', { headers: { cookie } }));
    expect(response.headers.has('location')).toBe(false);
  },
);

it.each([
  '/home',
  '/login?returnTo=%2Fmy',
  '/terms/withdrawal',
  '/terms',
  '/onboarding?step=name',
  '/auth/kakao/login',
  '/auth/kakao/callback?code=example',
  '/api/home',
  '/api/auth/refresh',
  '/api/v1/auth/logout',
  '/towers/new/complete',
  '/_next/static/app.js',
])('%s는 미들웨어 대상에서 제외한다', (path) => {
  expect(unstable_doesMiddlewareMatch({ config, url: origin + path })).toBe(false);
});

it.each([
  ['/my', '/my'],
  ['/my?dialog=withdraw&_rsc=123', '/my?dialog=withdraw'],
  ['/my?dialog=logout', '/my?dialog=logout'],
  ['/my?dialog=unknown&returnTo=https://other.example', '/my'],
  ['/my/account', '/my/account'],
  ['/my/profile', '/my/profile'],
  ['/my/notices', '/my/notices'],
  ['/my/inquiry', '/my/inquiry'],
  ['/my/policy', '/my/policy'],
])('비로그인 요청 %s는 허용한 주소만 담아 로그인으로 보낸다', (path, returnTo) => {
  const url = origin + path;
  expect(unstable_doesMiddlewareMatch({ config, url })).toBe(true);
  const response = proxy(new NextRequest(url));
  expect(response.status).toBe(307);
  expect(response.headers.get('location')).toBe(
    origin + '/login?returnTo=' + encodeURIComponent(returnTo),
  );
  expect(response.headers.get('cache-control')).toContain('no-store');
  const signedIn = proxy(new NextRequest(url, { headers: { cookie: 'moun-access=access' } }));
  expect(signedIn.headers.has('location')).toBe(false);
});

it('목록에 없는 하위 페이지는 기존 404 처리를 따른다', () => {
  expect(proxy(new NextRequest(origin + '/my/__proto__')).headers.has('location')).toBe(false);
});
