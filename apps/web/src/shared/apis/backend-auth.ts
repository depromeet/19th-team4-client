import { setServerAccessTokenProvider, type OnboardingStatus } from '@moun/api/server';
import { z } from 'zod';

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
