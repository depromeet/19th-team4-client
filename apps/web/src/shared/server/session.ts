import type { TokenResponse } from '@moun/api/server';
import type { NextResponse } from 'next/server';
import { z } from 'zod';

import { appOrigin } from './app-origin';

export const ACCESS = 'moun-access';
export const REFRESH = 'moun-refresh';

export const tokenResponse = z.object({
  data: z.object({ accessToken: z.string().trim().min(1), refreshToken: z.string().trim().min(1) }),
});

export function cookieOptions() {
  const uri = appOrigin();
  const local =
    uri && ['localhost', '127.0.0.1'].includes(new URL(uri).hostname) && uri.startsWith('http:');
  return { httpOnly: true, sameSite: 'lax', secure: !local } as const;
}

export function setSession(response: NextResponse, tokens: TokenResponse | null) {
  const options = { ...cookieOptions(), ...(tokens ? {} : { maxAge: 0 }) };
  response.cookies.set(ACCESS, tokens?.accessToken ?? '', { ...options, path: '/' });
  response.cookies.set(REFRESH, tokens?.refreshToken ?? '', { ...options, path: '/api' });
}
