import { defineConfig } from 'orval';

// 응답 지연은 실제 네트워크처럼 보이도록 400–600ms 사이에서 흔든다.
const MOCK_DELAY = () => 400 + Math.round(Math.random() * 200);

export default defineConfig({
  api: {
    input: { target: './openapi.yaml' },
    output: {
      target: './src/__generated__/endpoints.ts',
      schemas: './src/__generated__/model',
      mode: 'tags-split',
      namingConvention: 'kebab-case',
      client: 'react-query',
      httpClient: 'fetch',
      clean: true,
      indexFiles: true,
      urlEncodeParameters: true,
      mock: {
        generators: [
          { type: 'msw', useExamples: true, delay: MOCK_DELAY, delayFunctionLazyExecute: true },
        ],
      },
      override: {
        enumGenerationType: 'const',
        mutator: { path: './src/http.ts', name: 'http' },
        fetch: { includeHttpResponseReturnType: false },
        query: { useSuspenseQuery: true, signal: true },
      },
    },
    hooks: { afterAllFilesWrite: 'prettier --write' },
  },
});
