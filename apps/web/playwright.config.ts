import { defineConfig, devices } from '@playwright/test';

const PORT = Number(process.env.PORT ?? 3000);
const baseURL = `http://localhost:${PORT}`;

/**
 * Next.js E2E 테스트 설정
 * @see https://playwright.dev/docs/test-configuration
 */
export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: 'html',
  use: {
    baseURL,
    trace: 'on-first-retry',
  },
  projects: [
    {
      name: 'chromium',
      use: {
        ...devices['Desktop Chrome'],
        // 헤드리스 Chromium 은 WebGL 을 CPU 로 그려 느리므로, 꺼서 온보딩의 대체 배경으로 확인한다
        launchOptions: { args: ['--disable-3d-apis'] },
      },
    },
    { name: 'mobile-safari', use: { ...devices['iPhone 15'] } },
  ],
  webServer: {
    // CI 에서는 프로덕션 빌드로, 로컬에서는 개발 서버로 실행
    command: process.env.CI ? `pnpm build && pnpm start -p ${PORT}` : `pnpm dev -p ${PORT}`,
    url: baseURL,
    reuseExistingServer: !process.env.CI,
    // 백엔드 없이 MSW 목으로 테스트한다. (프로덕션 빌드는 명시적으로 켜야 한다)
    env: {
      NEXT_PUBLIC_API_MOCKING: 'enabled',
      NEXT_PUBLIC_API_BASE_URL: '',
      NEXT_PUBLIC_SAJU_API_BASE_URL: '',
    },
    timeout: 120_000,
  },
});
