import { readdirSync } from 'node:fs';

import next from '@moun/eslint-config/next';
import { defineConfig } from 'eslint/config';
import { defineConfig, globalIgnores } from 'eslint/config';

const features = readdirSync(new URL('./src/features', import.meta.url), { withFileTypes: true })
  .filter((entry) => entry.isDirectory())
  .map((entry) => entry.name);

export default defineConfig([
  ...next,
  // MSW 가 생성하는 워커 스크립트
  globalIgnores(['public/mockServiceWorker.js']),
  {
    // 코드 배치 규칙 (AGENTS.md): shared 는 features 를 모르고, feature 끼리는 서로 import 하지 않는다.
    files: ['src/**/*.{ts,tsx}'],
    rules: {
      'import/no-restricted-paths': [
        'error',
        {
          zones: [
            {
              target: './src/shared',
              from: ['./src/features', './src/app'],
              message: 'shared 는 features·app 을 import 하지 않습니다.',
            },
            ...features.map((feature) => ({
              target: `./src/features/${feature}`,
              from: './src/features',
              except: [`./${feature}`],
              message:
                '다른 feature 를 import 하지 않습니다. 함께 쓰는 코드는 src/shared 로 옮기세요.',
            })),
            {
              target: './src/features',
              from: './src/app',
              message: 'features 는 app(라우트)을 import 하지 않습니다.',
            },
          ],
        },
      ],
    },
  },
]);
