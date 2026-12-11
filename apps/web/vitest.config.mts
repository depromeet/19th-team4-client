import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { playwright } from '@vitest/browser-playwright';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  plugins: [react()],
  resolve: {
    // tsconfig 의 paths(@/*) 를 그대로 사용
    tsconfigPaths: true,
  },
  test: {
    globals: true,
    projects: [
      {
        // 순수 로직·훅·간단한 컴포넌트
        extends: true,
        test: {
          name: 'unit',
          environment: 'jsdom',
          setupFiles: ['./vitest.setup.ts'],
          include: ['src/**/*.test.{ts,tsx}'],
          exclude: ['src/**/*.browser.test.{ts,tsx}'],
        },
      },
      {
        // 실제 브라우저가 필요한 컴포넌트(폼·시트·다이얼로그·SVG 레이아웃)
        extends: true,
        // 실제 스타일로 렌더링하도록 Tailwind 를 컴파일한다.
        plugins: [tailwindcss()],
        // Next.js 가 빌드 때 채우는 process.env 를 브라우저 테스트에서도 쓸 수 있게 한다.
        define: {
          'process.env': JSON.stringify({ NODE_ENV: 'test', NEXT_PUBLIC_API_MOCKING: 'disabled' }),
        },
        test: {
          name: 'browser',
          include: ['src/**/*.browser.test.{ts,tsx}'],
          setupFiles: ['./vitest.browser.setup.ts'],
          browser: {
            enabled: true,
            headless: true,
            provider: playwright(),
            instances: [{ browser: 'chromium', viewport: { width: 402, height: 874 } }],
          },
        },
      },
    ],
  },
});
