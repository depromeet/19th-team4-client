import { setServerAccessTokenProvider, type OnboardingStatus } from '@moun/api/server';
import { type AuthTokens, isAuthTokens } from '@moun/shared/bridge';
import { z } from 'zod';

import { postToApp, requestApp } from '@/shared/bridge/bridge';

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

/** 로그인 토큰을 저장하고, 앱이라면 앱에도 보관한다. */
export function saveBackendTokens(tokens: AuthTokens) {
  window.sessionStorage.setItem('auth-tokens', JSON.stringify(tokens));
  postToApp({ type: 'auth.set', payload: tokens });
}

export function clearBackendTokens() {
  postToApp({ type: 'auth.clear' });
  try {
    window.sessionStorage.removeItem('auth-tokens');
    window.sessionStorage.removeItem('onboarding-status');
  } catch {
    // 저장소를 쓸 수 없으면 지울 것도 없다.
  }
}

let restored: Promise<void> | undefined;

/**
 * 앱에 보관한 토큰을 이 탭의 sessionStorage 로 가져온다. (WebView 는 다시 열면 비어 있다)
 * 데이터를 요청하기 전에 기다린다. 브라우저에서는 바로 풀린다.
 */
export function restoreSession(): Promise<void> {
  restored ??= getBackendAccessToken()
    ? Promise.resolve()
    : requestApp('auth.get').then((tokens) => {
        if (!isAuthTokens(tokens)) return;
        try {
          window.sessionStorage.setItem('auth-tokens', JSON.stringify(tokens));
        } catch {
          // 저장할 수 없으면 로그인하지 않은 상태로 둔다.
        }
      });
  return restored;
}

setServerAccessTokenProvider(getBackendAccessToken);

/**
 * 로그인 콜백이 확인한 온보딩 상태를 한 번만 꺼낸다. 다음 화면에서 같은 요청을 다시 보내지 않게 한다.
 * 꺼낸 뒤에는 지워, 새로고침하면 서버에서 최신 상태를 다시 받는다.
 */
export function takeLoginOnboardingStatus(): OnboardingStatus | null {
  try {
    const stored = sessionStorage.getItem('onboarding-status');
    sessionStorage.removeItem('onboarding-status');
    return z
      .object({ hasSajuProfile: z.boolean(), hasActiveWish: z.boolean() })
      .parse(JSON.parse(stored ?? 'null'));
  } catch {
    return null;
  }
}
