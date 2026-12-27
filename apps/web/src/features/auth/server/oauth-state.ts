import type { LoginRequest } from '@moun/api/server';
import type { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';

import { returnPath } from '@/shared/auth/return-path';
import { cookieOptions } from '@/shared/server/session';

const LIFETIME_SECONDS = 600;
export type OAuthCallback = {
  provider: LoginRequest['provider'];
  redirectUri: string;
  method: 'GET' | 'POST';
};

function options(callback: OAuthCallback) {
  return {
    ...cookieOptions(),
    path: new URL(callback.redirectUri).pathname,
    // 외부 사이트에서 POST로 복귀하는 경우에만 임시 키 쿠키를 함께 보낸다.
    ...(callback.method === 'POST' && { sameSite: 'none' as const, secure: true }),
  };
}

function algorithm(iv: Uint8Array<ArrayBuffer>, callback: OAuthCallback) {
  const { provider, redirectUri, method } = callback;
  const additionalData = new TextEncoder().encode(JSON.stringify([provider, method, redirectUri]));
  return { name: 'AES-GCM', iv, additionalData };
}

const loginState = z.object({
  entry: z.enum(['landing', 'notify']),
  reading: z.string().max(128),
  returnTo: returnPath.optional(),
  createdAt: z.number(),
});

export type LoginState = z.infer<typeof loginState>;

function importKey(bytes: Uint8Array<ArrayBuffer>) {
  return crypto.subtle.importKey('raw', bytes, 'AES-GCM', false, ['encrypt', 'decrypt']);
}

// 복귀 경로와 사주 식별자는 로그인 제공자에 평문으로 보내지 않는다.
// 요청마다 다른 키를 콜백 전용 쿠키에 보관해 같은 브라우저에서 시작한 로그인만 받는다.
export async function createLoginState(
  callback: OAuthCallback,
  data: Omit<LoginState, 'createdAt'>,
) {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const secret = crypto.getRandomValues(new Uint8Array(32));
  const payload = JSON.stringify({ ...data, createdAt: Date.now() });
  const encrypted = await crypto.subtle.encrypt(
    algorithm(iv, callback),
    await importKey(secret),
    new TextEncoder().encode(payload),
  );
  const id = Buffer.from(iv).toString('base64url');
  return {
    state: id + '.' + Buffer.from(encrypted).toString('base64url'),
    bind(response: NextResponse) {
      response.cookies.set('moun-oauth-' + id, Buffer.from(secret).toString('base64url'), {
        ...options(callback),
        maxAge: LIFETIME_SECONDS,
      });
    },
  };
}

export async function readLoginState(
  request: NextRequest,
  callback: OAuthCallback,
  values: string[],
) {
  const state = values[0];
  if (values.length !== 1 || !state || state.length > 2048) return null;
  const match = /^([\w-]{16})\.([\w-]+)$/.exec(state);
  if (!match) return null;
  const id = match[1]!;
  const name = 'moun-oauth-' + id;
  const secret = request.cookies.get(name)?.value;
  if (!secret) return null;
  try {
    const encrypted = Buffer.from(match[2]!, 'base64url');
    if (encrypted.toString('base64url') !== match[2]) return null;
    const plaintext = await crypto.subtle.decrypt(
      algorithm(Buffer.from(id, 'base64url'), callback),
      await importKey(Buffer.from(secret, 'base64url')),
      encrypted,
    );
    const saved = loginState.parse(JSON.parse(new TextDecoder().decode(plaintext)));
    const age = Date.now() - saved.createdAt;
    if (age < 0 || age > LIFETIME_SECONDS * 1000) return null;
    return {
      ...saved,
      state,
      clear(response: NextResponse) {
        response.cookies.set(name, '', { ...options(callback), maxAge: 0 });
      },
    };
  } catch {
    return null;
  }
}
