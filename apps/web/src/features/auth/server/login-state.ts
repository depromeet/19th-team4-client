import type { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';

import { cookieOptions } from '@/shared/server/session';

const lifetime = 600;
const options = () => ({ ...cookieOptions(), path: '/auth/kakao/callback' });

export const returnPath = z.literal('/my?dialog=withdraw');
const loginState = z.object({
  entry: z.enum(['landing', 'notify']),
  reading: z.string().max(128),
  returnTo: returnPath.optional(),
  createdAt: z.number(),
});

function importKey(bytes: Uint8Array<ArrayBuffer>) {
  return crypto.subtle.importKey('raw', bytes, 'AES-GCM', false, ['encrypt', 'decrypt']);
}

// 복귀 경로와 사주 식별자는 카카오에 평문으로 보내지 않는다.
// 요청마다 다른 키를 콜백 전용 쿠키에 보관해 같은 브라우저에서 시작한 로그인만 받는다.
export async function createLoginState(data: Omit<z.infer<typeof loginState>, 'createdAt'>) {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const secret = crypto.getRandomValues(new Uint8Array(32));
  const payload = JSON.stringify({ ...data, createdAt: Date.now() });
  const encrypted = await crypto.subtle.encrypt(
    { name: 'AES-GCM', iv },
    await importKey(secret),
    new TextEncoder().encode(payload),
  );
  const id = Buffer.from(iv).toString('base64url');
  return {
    state: id + '.' + Buffer.from(encrypted).toString('base64url'),
    bind(response: NextResponse) {
      response.cookies.set('moun-kakao-' + id, Buffer.from(secret).toString('base64url'), {
        ...options(),
        maxAge: lifetime,
      });
    },
  };
}

export async function readLoginState(request: NextRequest) {
  const values = request.nextUrl.searchParams.getAll('state');
  const state = values[0];
  if (values.length !== 1 || !state || state.length > 2048) return null;
  const match = /^([\w-]{16})\.([\w-]+)$/.exec(state);
  if (!match) return null;
  const id = match[1]!;
  const name = 'moun-kakao-' + id;
  const secret = request.cookies.get(name)?.value;
  if (!secret) return null;
  try {
    const encrypted = Buffer.from(match[2]!, 'base64url');
    if (encrypted.toString('base64url') !== match[2]) return null;
    const plaintext = await crypto.subtle.decrypt(
      { name: 'AES-GCM', iv: Buffer.from(id, 'base64url') },
      await importKey(Buffer.from(secret, 'base64url')),
      encrypted,
    );
    const saved = loginState.parse(JSON.parse(new TextDecoder().decode(plaintext)));
    const age = Date.now() - saved.createdAt;
    if (age < 0 || age > lifetime * 1000) return null;
    return {
      ...saved,
      state,
      clear(response: NextResponse) {
        response.cookies.set(name, '', { ...options(), maxAge: 0 });
      },
    };
  } catch {
    return null;
  }
}
