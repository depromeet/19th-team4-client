import type { LoginRequest, TokenResponse } from '@moun/api/server';
import { type NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';

import { isApiMockingEnabled } from '@/shared/apis/mocking';
import { loginPath, parseReturnPath } from '@/shared/auth/return-path';
import { BFF_ERRORS, apiError, backendFetch, isSameOrigin } from '@/shared/server/backend';
import { setSession, tokenResponse } from '@/shared/server/session';

import {
  createOAuthState,
  readOAuthState,
  type OAuthCallback,
  type OAuthEntry,
} from './oauth-state';
import { completeWithdrawal, prepareWithdrawal, withdrawalFailure } from './withdrawal';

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
  authorize: (state: string, entry: OAuthEntry['entry']) => URL;
  callbackParams: (request: NextRequest) => URLSearchParams | Promise<URLSearchParams>;
};

async function authorize(config: OAuthConfig, data: OAuthEntry) {
  const { state, bind } = await createOAuthState(config, data);
  const response = redirect(config.authorize(state, data.entry));
  bind(response);
  return response;
}

export function createOAuthHandlers(configure: (request: NextRequest) => OAuthConfig | null) {
  return {
    async startLogin(request: NextRequest) {
      const config = configure(request);
      if (!config) return apiError(BFF_ERRORS.OAUTH_NOT_CONFIGURED);
      const params = request.nextUrl.searchParams;
      const returnTo = parseReturnPath(params.get('returnTo'));
      const entry = !returnTo && params.get('entry') === 'notify' ? 'notify' : 'landing';
      const reading = entry === 'notify' ? (params.get('reading') ?? '') : '';
      if (reading.length > 128) return apiError(BFF_ERRORS.INVALID_READING);

      return authorize(config, { entry, reading, returnTo });
    },

    async startWithdrawal(request: NextRequest) {
      if (!isSameOrigin(request)) return apiError(BFF_ERRORS.INVALID_ORIGIN);
      if (isApiMockingEnabled) {
        const response = redirect(new URL('/', request.url));
        setSession(response, null);
        return response;
      }

      const config = configure(request);
      if (!config) return redirect(new URL(withdrawalFailure(), request.url));
      const entry = await prepareWithdrawal(request, config.provider);
      if (typeof entry === 'string') return redirect(new URL(entry, config.redirectUri));
      return authorize(config, entry);
    },

    async finishLogin(request: NextRequest) {
      const config = configure(request);
      if (!config) return apiError(BFF_ERRORS.OAUTH_NOT_CONFIGURED);
      if (request.method !== config.method) return apiError(BFF_ERRORS.METHOD_NOT_ALLOWED);
      const params = await config.callbackParams(request);
      return completeOAuth(request, config, params);
    },
  };
}

async function onboardingPath(accessToken: string, entry: 'landing' | 'notify') {
  const response = await backendFetch('/me/onboarding', {
    headers: { Authorization: 'Bearer ' + accessToken },
  });
  if (!response.ok) return null;
  const onboarding = z.object({
    data: z.object({ hasSajuProfile: z.boolean(), hasActiveWish: z.boolean() }),
  });

  const { data } = onboarding.parse(await response.json());
  if (data.hasActiveWish) return '/home';
  return entry === 'landing' ? '/terms' : '/towers/new/complete';
}

async function completeOAuth(
  request: NextRequest,
  callback: OAuthCallback,
  params: URLSearchParams,
) {
  const { provider, redirectUri } = callback;
  const saved = await readOAuthState(request, callback, params.getAll('state'));
  if (!saved) return redirect(new URL('/?loginError=1', redirectUri));

  const finish = (path: string | URL, tokens?: TokenResponse | null) => {
    const response = redirect(new URL(path, redirectUri));
    saved.clear(response);
    if (tokens !== undefined) setSession(response, tokens);
    return response;
  };

  const codes = params.getAll('code');
  const body: LoginRequest | null =
    codes.length === 1 && codes[0] && !params.has('error')
      ? { provider, code: codes[0], redirectUri, state: saved.state }
      : null;

  if (saved.entry === 'withdraw') {
    if (params.get('error') === 'access_denied') return finish('/my');
    if (!body) return finish(withdrawalFailure());
    const failure = await completeWithdrawal(request, saved.sessionBinding, body);
    return failure ? finish(failure) : finish('/', null);
  }

  const entryPath = saved.entry === 'notify' ? '/towers/new/notify' : '/';
  const retry = new URL(saved.returnTo ? loginPath(saved.returnTo) : entryPath, redirectUri);
  if (saved.reading) retry.searchParams.set('reading', saved.reading);
  retry.searchParams.set('loginError', '1');
  if (!body) return finish(retry);

  try {
    const login = await backendFetch('/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    if (!login.ok) return finish(retry);
    const { data: tokens } = tokenResponse.parse(await login.json());
    const destination = saved.returnTo ?? (await onboardingPath(tokens.accessToken, saved.entry));
    return destination ? finish(destination, tokens) : finish(retry);
  } catch {
    return finish(retry);
  }
}
