import { setServerAccessTokenProvider } from '@moun/api/server';

/** PR #56의 탭 단위 로그인 세션에서 API 요청에 사용할 토큰을 읽는다. */
export function getBackendAccessToken(): string | null {
  if (typeof window === 'undefined') return null;
  try {
    const stored = window.sessionStorage.getItem('auth-tokens');
    if (!stored) return null;
    const tokens: unknown = JSON.parse(stored);
    if (
      typeof tokens !== 'object' ||
      tokens === null ||
      !('accessToken' in tokens) ||
      typeof tokens.accessToken !== 'string' ||
      !tokens.accessToken.trim()
    )
      return null;
    return tokens.accessToken;
  } catch {
    return null;
  }
}

setServerAccessTokenProvider(getBackendAccessToken);
