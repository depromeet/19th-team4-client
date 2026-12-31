import type { LoginRequest } from '@moun/api/server';
import type { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';

import { parseReturnPath, type ReturnPath } from '@/shared/auth/return-path';
import { cookieOptions } from '@/shared/server/session';

export type OAuthCallback = {
  provider: LoginRequest['provider'];
  redirectUri: string;
  method: 'GET' | 'POST';
};

function options(callback: OAuthCallback) {
  return {
    ...cookieOptions(),
    maxAge: 600,
    path: new URL(callback.redirectUri).pathname,
    // 외부 POST 콜백에는 SameSite=Lax 쿠키가 전달되지 않는다.
    ...(callback.method === 'POST' && { sameSite: 'none' as const, secure: true }),
  };
}

function algorithm(iv: Uint8Array<ArrayBuffer>, callback: OAuthCallback) {
  const { provider, redirectUri, method } = callback;
  const additionalData = new TextEncoder().encode(JSON.stringify([provider, method, redirectUri]));
  return { name: 'AES-GCM', iv, additionalData };
}

const oauthEntry = z.discriminatedUnion('entry', [
  z.object({
    entry: z.enum(['landing', 'notify']),
    reading: z.string().max(128),
    returnTo: z.custom<ReturnPath>((path) => parseReturnPath(path) !== undefined).optional(),
  }),
  z.object({ entry: z.literal('withdraw'), sessionBinding: z.string() }),
]);

export type OAuthEntry = z.infer<typeof oauthEntry>;

function importKey(bytes: Uint8Array<ArrayBuffer>) {
  return crypto.subtle.importKey('raw', bytes, 'AES-GCM', false, ['encrypt', 'decrypt']);
}

// 여러 탭에서 동시에 로그인할 수 있도록 요청별로 키를 보관한다.
export async function createOAuthState(callback: OAuthCallback, data: OAuthEntry) {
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
      response.cookies.set(
        'moun-oauth-' + id,
        Buffer.from(secret).toString('base64url'),
        options(callback),
      );
    },
  };
}

export async function readOAuthState(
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
    const saved = oauthEntry
      .and(z.object({ createdAt: z.number() }))
      .parse(JSON.parse(new TextDecoder().decode(plaintext)));
    const age = Date.now() - saved.createdAt;
    const cookie = options(callback);
    if (age < 0 || age > cookie.maxAge * 1000) return null;
    return {
      ...saved,
      state,
      clear(response: NextResponse) {
        response.cookies.set(name, '', { ...cookie, maxAge: 0 });
      },
    };
  } catch {
    return null;
  }
}
