import type { LoginRequest } from '@moun/api/server';
import { type NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';

import { BFF_ERRORS, apiError, backendFetch } from '@/shared/server/backend';
import { cookieOptions, setSession, tokenResponse } from '@/shared/server/session';

const STATE = 'moun-kakao';
const expiresIn = 600;
const stateCookie = z.object({
  state: z.string().uuid(),
  entry: z.enum(['landing', 'notify', 'withdraw']),
  reading: z.string().max(128),
  createdAt: z.number(),
});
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

export function startLogin(request: NextRequest) {
  const key = process.env.NEXT_PUBLIC_KAKAO_REST_API_KEY;
  const redirectUri = process.env.NEXT_PUBLIC_KAKAO_REDIRECT_URI;
  if (!key || !redirectUri) return apiError(BFF_ERRORS.KAKAO_NOT_CONFIGURED);

  const params = request.nextUrl.searchParams;
  const requested = params.get('entry');
  const entry = requested === 'notify' || requested === 'withdraw' ? requested : 'landing';
  const reading = entry === 'notify' ? (params.get('reading') ?? '') : '';
  if (reading.length > 128) return apiError(BFF_ERRORS.INVALID_READING);

  const state = crypto.randomUUID();
  const url = new URL('https://kauth.kakao.com/oauth/authorize');
  url.search = new URLSearchParams({
    client_id: key,
    redirect_uri: redirectUri,
    response_type: 'code',
    state,
  }).toString();
  const response = redirect(url);
  response.cookies.set(STATE, JSON.stringify({ state, entry, reading, createdAt: Date.now() }), {
    ...cookieOptions(),
    path: '/auth/kakao/callback',
    maxAge: expiresIn,
  });
  return response;
}

function readState(request: NextRequest) {
  try {
    return stateCookie.parse(JSON.parse(request.cookies.get(STATE)?.value ?? 'null'));
  } catch {
    return null;
  }
}

export async function finishLogin(request: NextRequest) {
  const redirectUri = process.env.NEXT_PUBLIC_KAKAO_REDIRECT_URI;
  if (!redirectUri) return apiError(BFF_ERRORS.KAKAO_NOT_CONFIGURED);

  const params = request.nextUrl.searchParams;
  const code = params.get('code');
  const saved = readState(request);
  const retryPaths = { landing: '/', notify: '/towers/new/notify', withdraw: '/terms/withdrawal' };
  const retry = new URL(retryPaths[saved?.entry ?? 'landing'], redirectUri);
  if (saved?.reading) retry.searchParams.set('reading', saved.reading);
  function finish(url: URL) {
    const response = redirect(url);
    response.cookies.set(STATE, '', {
      ...cookieOptions(),
      path: '/auth/kakao/callback',
      maxAge: 0,
    });
    return response;
  }
  retry.searchParams.set('loginError', '1');
  if (
    !saved ||
    !code ||
    params.has('error') ||
    saved.state !== params.get('state') ||
    saved.createdAt > Date.now() ||
    Date.now() - saved.createdAt > expiresIn * 1000
  )
    return finish(retry);

  try {
    const body: LoginRequest = { provider: 'KAKAO', code, redirectUri, state: saved.state };
    // 일반 로그인은 가입까지 처리하므로 탈퇴 시에는 기존 회원만 인증한다.
    const withdrawing = saved.entry === 'withdraw';
    const login = await backendFetch(withdrawing ? '/auth/login/existing' : '/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    if (!login.ok) {
      if (withdrawing && login.status === 404 && (await login.json()).code === 'MEMBER_NOT_FOUND')
        retry.searchParams.set('loginError', 'unregistered');
      return finish(retry);
    }
    const { data: tokens } = tokenResponse.parse(await login.json());
    if (withdrawing) {
      const response = finish(new URL('/my?dialog=withdraw', redirectUri));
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
