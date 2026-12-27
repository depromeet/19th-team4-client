import type { LoginRequest } from '@moun/api/server';
import { type NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';

import { BFF_ERRORS, apiError, backendFetch } from '@/shared/server/backend';
import { setSession, tokenResponse } from '@/shared/server/session';

import { createLoginState, readLoginState, returnPath } from './login-state';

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

export async function startLogin(request: NextRequest) {
  const key = process.env.NEXT_PUBLIC_KAKAO_REST_API_KEY;
  const redirectUri = process.env.NEXT_PUBLIC_KAKAO_REDIRECT_URI;
  if (!key || !redirectUri) return apiError(BFF_ERRORS.KAKAO_NOT_CONFIGURED);

  const params = request.nextUrl.searchParams;
  const returnTo = returnPath.safeParse(params.get('returnTo')).data;
  const entry = !returnTo && params.get('entry') === 'notify' ? 'notify' : 'landing';
  const reading = entry === 'notify' ? (params.get('reading') ?? '') : '';
  if (reading.length > 128) return apiError(BFF_ERRORS.INVALID_READING);

  const { state, bind } = await createLoginState({ entry, reading, returnTo });
  const url = new URL('https://kauth.kakao.com/oauth/authorize');
  url.search = new URLSearchParams({
    client_id: key,
    redirect_uri: redirectUri,
    response_type: 'code',
    state,
  }).toString();
  const response = redirect(url);
  bind(response);
  return response;
}

export async function finishLogin(request: NextRequest) {
  const redirectUri = process.env.NEXT_PUBLIC_KAKAO_REDIRECT_URI;
  if (!redirectUri) return apiError(BFF_ERRORS.KAKAO_NOT_CONFIGURED);

  const params = request.nextUrl.searchParams;
  const code = params.get('code');
  const saved = await readLoginState(request);
  const retry = new URL(
    saved?.returnTo ?? (saved?.entry === 'notify' ? '/towers/new/notify' : '/'),
    redirectUri,
  );
  if (saved?.reading) retry.searchParams.set('reading', saved.reading);
  retry.searchParams.set('loginError', '1');

  function finish(url: URL) {
    const response = redirect(url);
    saved?.clear(response);
    return response;
  }
  if (!saved || !code || params.has('error')) return finish(retry);

  try {
    const body: LoginRequest = { provider: 'KAKAO', code, redirectUri, state: saved.state };
    const login = await backendFetch('/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    if (!login.ok) return finish(retry);
    const { data: tokens } = tokenResponse.parse(await login.json());
    if (saved.returnTo) {
      const response = finish(new URL(saved.returnTo, redirectUri));
      setSession(response, tokens);
      return response;
    }
    const status = await backendFetch('/me/onboarding', {
      headers: { Authorization: 'Bearer ' + tokens.accessToken },
    });
    if (!status.ok) return finish(retry);
    const { data } = onboarding.parse(await status.json());
    const destination = data.hasActiveWish
      ? '/home'
      : saved.entry === 'landing'
        ? '/terms'
        : '/towers/new/complete';
    const response = finish(new URL(destination, redirectUri));
    setSession(response, tokens);
    return response;
  } catch {
    return finish(retry);
  }
}
