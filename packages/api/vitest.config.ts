import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'node',
    // http 래퍼가 Node 에서 절대 주소로 요청하도록 기준 주소를 준다.
    env: { NEXT_PUBLIC_API_BASE_URL: 'http://localhost' },
    include: ['src/**/*.test.ts'],
  },
});
