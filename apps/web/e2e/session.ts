import type { BrowserContext } from '@playwright/test';

// Proxy에서는 MSW의 로그인 상태를 읽을 수 없어 쿠키를 따로 설정한다.
export async function signIn({ context }: { context: BrowserContext }) {
  await context.addCookies([
    { name: 'moun-access', value: 'mock', domain: 'localhost', path: '/my', httpOnly: true },
  ]);
}
