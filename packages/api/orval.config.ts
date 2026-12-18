import { defineConfig, type OpenApiDocument } from 'orval';

import serverSpec from './openapi.server.json';
import { publicOperations, writeProxyRoutes } from './orval-proxy-routes';
import transformServer from './orval-server-transformer';

// 응답 지연은 실제 네트워크처럼 보이도록 400–600ms 사이에서 흔든다.
const MOCK_DELAY = () => 400 + Math.round(Math.random() * 200);

const output = {
  mode: 'tags-split',
  namingConvention: 'kebab-case',
  client: 'react-query',
  httpClient: 'fetch',
  clean: true,
  indexFiles: true,
  urlEncodeParameters: true,
} as const;
const override = {
  enumGenerationType: 'const',
  fetch: { includeHttpResponseReturnType: false },
  query: { useSuspenseQuery: true, signal: true },
} as const;
const hooks = { afterAllFilesWrite: 'prettier --write' };

export default defineConfig({
  api: {
    input: { target: './openapi.yaml' },
    output: {
      target: './src/__generated__/endpoints.ts',
      schemas: './src/__generated__/model',
      ...output,
      mock: {
        generators: [
          { type: 'msw', useExamples: true, delay: MOCK_DELAY, delayFunctionLazyExecute: true },
        ],
      },
      override: {
        ...override,
        mutator: { path: './src/http.ts', name: 'http' },
      },
    },
    hooks,
  },
  server: async () => {
    const server = await transformServer(structuredClone(serverSpec) as OpenApiDocument);
    await writeProxyRoutes(server);

    return {
      input: { target: server },
      output: {
        target: './src/server/__generated__/endpoints.ts',
        schemas: './src/server/__generated__/model',
        ...output,
        override: {
          ...override,
          mutator: { path: './src/http.ts', name: 'serverHttp' },
          operations: publicOperations(server),
          query: { ...override.query, version: 5 },
        },
      },
      hooks,
    };
  },
});
