import { afterEach, expect, it, vi } from 'vitest';

import { getBackendAccessToken } from './backend-auth';

afterEach(() => {
  sessionStorage.clear();
  vi.restoreAllMocks();
});

it('로그인 PR이 저장한 세션에서 현재 액세스 토큰을 읽는다', () => {
  sessionStorage.setItem(
    'auth-tokens',
    JSON.stringify({ accessToken: 'token-1', refreshToken: 'refresh' }),
  );
  expect(getBackendAccessToken()).toBe('token-1');
  sessionStorage.setItem('auth-tokens', JSON.stringify({ accessToken: 'token-2' }));
  expect(getBackendAccessToken()).toBe('token-2');
  sessionStorage.removeItem('auth-tokens');
  expect(getBackendAccessToken()).toBeNull();
});

it('손상됐거나 접근할 수 없는 세션은 토큰 없이 처리한다', () => {
  sessionStorage.setItem('auth-tokens', '{');
  expect(getBackendAccessToken()).toBeNull();
  sessionStorage.setItem('auth-tokens', JSON.stringify({ accessToken: '  ' }));
  expect(getBackendAccessToken()).toBeNull();
  vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
    throw new Error('blocked');
  });
  expect(getBackendAccessToken()).toBeNull();
});
