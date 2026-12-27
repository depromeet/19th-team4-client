import type { LoginRequest } from '@moun/api/server';
import { type NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';

import { loginPath, returnPath } from '@/shared/auth/return-path';
import { BFF_ERRORS, apiError, backendFetch } from '@/shared/server/backend';
import { setSession, tokenResponse } from '@/shared/server/session';

import {
  createLoginState,
  readLoginState,
  type OAuthCallback,
  type LoginState,
} from './oauth-state';

const onboarding = z.object({
  data: z.object({ hasSajuProfile: z.boolean(), hasActiveWish: z.boolean() }),
});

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

// 각 라우트가 제공자를 고정한다. 브라우저가 전달한 값으로 인증 수단을 선택하지 않는다.
export function createOAuthHandlers(configure: () => OAuthConfig | null) {
  return {
    async startLogin(request: NextRequest) {
      const config = configure();
      if (!config) return apiError(BFF_ERRORS.OAUTH_NOT_CONFIGURED);
      const params = request.nextUrl.searchParams;
      const returnTo = returnPath.safeParse(params.get('returnTo')).data;
      const entry = !returnTo && params.get('entry') === 'notify' ? 'notify' : 'landing';
      const reading = entry === 'notify' ? (params.get('reading') ?? '') : '';
      if (reading.length > 128) return apiError(BFF_ERRORS.INVALID_READING);

      const { state, bind } = await createLoginState(config, { entry, reading, returnTo });
      const response = redirect(config.authorize(state));
      bind(response);
      return response;
    },

    async finishLogin(request: NextRequest) {
      const config = configure();
      if (!config) return apiError(BFF_ERRORS.OAUTH_NOT_CONFIGURED);
      if (request.method !== config.method) return apiError(BFF_ERRORS.METHOD_NOT_ALLOWED);
      const params = await config.callbackParams(request);
      return completeLogin(request, config, params);
    },
  };
}

async function onboardingPath(accessToken: string, entry: LoginState['entry']) {
  const response = await backendFetch('/me/onboarding', {
    headers: { Authorization: 'Bearer ' + accessToken },
  });
  if (!response.ok) return null;
  const { data } = onboarding.parse(await response.json());
  if (data.hasActiveWish) return '/home';
  return entry === 'landing' ? '/terms' : '/towers/new/complete';
}

async function completeLogin(
  request: NextRequest,
  callback: OAuthCallback,
  params: URLSearchParams,
) {
  const { provider, redirectUri } = callback;
  const code = params.get('code');
  const saved = await readLoginState(request, callback, params.getAll('state'));
  const entryPath = saved?.entry === 'notify' ? '/towers/new/notify' : '/';
  const retry = new URL(saved?.returnTo ? loginPath(saved.returnTo) : entryPath, redirectUri);
  if (saved?.reading) retry.searchParams.set('reading', saved.reading);
  retry.searchParams.set('loginError', '1');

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
