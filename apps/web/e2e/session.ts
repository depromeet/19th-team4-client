import type { BrowserContext } from '@playwright/test';

// MSW의 로그인 상태는 브라우저에만 있다. 마이페이지 진입 검사용 쿠키를 해당 경로에만 둔다.
export async function signIn({ context }: { context: BrowserContext }) {
  await context.addCookies([
    { name: 'moun-access', value: 'mock', domain: 'localhost', path: '/my', httpOnly: true },
  ]);
}
