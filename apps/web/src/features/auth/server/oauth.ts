import type { LoginRequest } from '@moun/api/server';
import { type NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';

import { loginPath, parseReturnPath } from '@/shared/auth/return-path';
import { BFF_ERRORS, apiError, backendFetch } from '@/shared/server/backend';
import { setSession, tokenResponse } from '@/shared/server/session';

import {
  createLoginState,
  readLoginState,
  type OAuthCallback,
  type LoginState,
} from './oauth-state';

function redirect(url: URL) {
  return NextResponse.redirect(url, {
    status: 303,
    headers: {
      'Cache-Control': 'private, no-store',
      'Referrer-Policy': 'no-referrer',
    },
  });
}

type OAuthConfig = OAuthCallback & {
  authorize: (state: string) => URL;
  callbackParams: (request: NextRequest) => URLSearchParams | Promise<URLSearchParams>;
};

export function createOAuthHandlers(configure: (request: NextRequest) => OAuthConfig | null) {
  return {
    async startLogin(request: NextRequest) {
      const config = configure(request);
      if (!config) return apiError(BFF_ERRORS.OAUTH_NOT_CONFIGURED);
      const params = request.nextUrl.searchParams;
      const returnTo = parseReturnPath(params.get('returnTo'));
      const requested = returnTo ? null : params.get('entry');
      const entry = requested === 'wish' || requested === 'onboarding' ? requested : 'landing';

      const { state, bind } = await createLoginState(config, { entry, returnTo });
      const response = redirect(config.authorize(state));
      bind(response);
      return response;
    },

    async finishLogin(request: NextRequest) {
      const config = configure(request);
      if (!config) return apiError(BFF_ERRORS.OAUTH_NOT_CONFIGURED);
      if (request.method !== config.method) return apiError(BFF_ERRORS.METHOD_NOT_ALLOWED);
      const params = await config.callbackParams(request);
      return completeLogin(request, config, params);
    },
  };
}

/** 로그인한 뒤 활성 소원이 없을 때 이어 갈 화면 */
const NEXT_PATH: Record<LoginState['entry'], string> = {
  landing: '/onboarding',
  onboarding: '/saju/analyzing',
  wish: '/towers/new/complete',
};

/** 로그인하지 못했을 때 다시 시도할 화면 */
const RETRY_PATH: Record<LoginState['entry'], string> = {
  landing: '/?sheet=login',
  onboarding: '/onboarding?step=birth-time&sheet=account',
  wish: '/towers/new/complete',
};

async function onboardingPath(accessToken: string, entry: LoginState['entry']) {
  const response = await backendFetch('/me/onboarding', {
    headers: { Authorization: 'Bearer ' + accessToken },
  });
  if (!response.ok) return null;
  const onboarding = z.object({
    data: z.object({ hasSajuProfile: z.boolean(), hasActiveWish: z.boolean() }),
  });

  const { data } = onboarding.parse(await response.json());
  if (data.hasActiveWish) return '/home';
  return NEXT_PATH[entry];
}

async function completeLogin(
  request: NextRequest,
  callback: OAuthCallback,
  params: URLSearchParams,
) {
  const { provider, redirectUri } = callback;
  const code = params.get('code');
  const saved = await readLoginState(request, callback, params.getAll('state'));
  const entry = saved?.entry ?? 'landing';
  const retry = new URL(
    saved?.returnTo ? loginPath(saved.returnTo) : RETRY_PATH[entry],
    redirectUri,
  );
  const inSheet = !saved?.returnTo && entry !== 'wish';
  // 시트는 실패한 계정의 이름을 알리고, 사용자가 직접 취소했으면 알리지 않는다.
  if (!inSheet) retry.searchParams.set('loginError', '1');
  else if (params.get('error') !== 'access_denied')
    retry.searchParams.set('loginError', provider.toLowerCase());

  function finish(url: URL) {
    const response = redirect(url);
    saved?.clear(response);
    return response;
  }
  if (!saved || !code || params.has('error')) return finish(retry);

  try {
    const body: LoginRequest = { provider, code, redirectUri, state: saved.state };
    const login = await backendFetch('/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    if (!login.ok) return finish(retry);
    const { data: tokens } = tokenResponse.parse(await login.json());
    const destination = saved.returnTo ?? (await onboardingPath(tokens.accessToken, saved.entry));
    if (!destination) return finish(retry);
    const response = finish(new URL(destination, redirectUri));
    setSession(response, tokens);
    return response;
  } catch {
    return finish(retry);
  }
}
