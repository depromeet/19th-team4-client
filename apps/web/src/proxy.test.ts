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
  '/terms/privacy',
  '/onboarding?step=name',
  '/saju/analyzing',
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
