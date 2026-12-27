import type { OpenApiDocument } from 'orval';
import { expect, it } from 'vitest';

import serverSpec from './openapi.server.json';
import { buildProxyPattern, getProxyMethods, publicOperations } from './orval-proxy-routes';
import transformServer from './orval-server-transformer';
import { proxyRoutes } from './src/proxy/__generated__/routes';

it('체크인한 프록시 경로가 현재 서버 명세와 일치한다', async () => {
  const spec = await transformServer(structuredClone(serverSpec) as OpenApiDocument);
  for (const method of getProxyMethods()) {
    expect(proxyRoutes).toHaveProperty(method.toUpperCase(), buildProxyPattern(spec, method));
  }
});

const spec: OpenApiDocument = {
  openapi: '3.1.0',
  info: { title: 'test', version: '1' },
  security: [{ bearerAuth: [] }],
  paths: {
    '/items/{id}': {
      parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
      get: { responses: {} },
      put: { security: [], responses: {} },
    },
    '/optional': { get: { security: [{ bearerAuth: [] }, {}], responses: {} } },
    '/auth/login': { post: { tags: ['auth'], responses: {} } },
    '/saju/analyses': { post: { tags: ['saju'], security: [], responses: {} } },
  },
};

it('필수 인증과 요청 메서드를 확인하고 정수 경로만 허용한다', () => {
  const get = buildProxyPattern(spec, 'get');
  expect('items/42').toMatch(get);
  expect('items/abc').not.toMatch(get);
  expect('items/42/extra').not.toMatch(get);
  expect('optional').not.toMatch(get);
  expect('items/42').not.toMatch(buildProxyPattern(spec, 'put'));
  const post = buildProxyPattern(spec, 'post');
  expect('auth/login').not.toMatch(post);
  expect('saju/analyses').not.toMatch(post);
});

it('같은 태그에서도 메서드별 인증 설정으로 직접 호출과 프록시를 나눈다', () => {
  const api: OpenApiDocument = {
    ...spec,
    paths: {
      '/notices': {
        get: { operationId: 'notices', tags: ['news'], security: [], responses: {} },
        post: { operationId: 'createNotice', tags: ['news'], responses: {} },
      },
      '/saju': {
        get: { operationId: 'analysis', tags: ['saju'], security: [], responses: {} },
        put: { operationId: 'editAnalysis', tags: ['saju'], responses: {} },
      },
      '/auth/login': {
        post: { operationId: 'login', tags: ['auth'], security: [], responses: {} },
      },
    },
  };
  expect(publicOperations(api)).toEqual({
    notices: { mutator: { path: './src/http.ts', name: 'publicHttp' } },
    analysis: { mutator: { path: './src/http.ts', name: 'publicSajuHttp' } },
  });
  expect('notices').not.toMatch(buildProxyPattern(api, 'get'));
  expect('notices').toMatch(buildProxyPattern(api, 'post'));
  expect('saju').toMatch(buildProxyPattern(api, 'put'));
  expect('auth/login').not.toMatch(buildProxyPattern(api, 'post'));
});

it('전역 인증이 없거나 익명 접근이 가능하면 공개 요청으로 생성한다', () => {
  const api: OpenApiDocument = {
    ...spec,
    security: undefined,
    paths: {
      '/news': { get: { operationId: 'news', responses: {} } },
      '/preview': { patch: { operationId: 'preview', responses: {} } },
      '/optional': {
        get: { operationId: 'optional', security: [{ bearerAuth: [] }, {}], responses: {} },
      },
    },
  };
  expect(Object.keys(publicOperations(api)).sort()).toEqual(['news', 'optional', 'preview']);
  expect('news').not.toMatch(buildProxyPattern(api, 'get'));
});

it('다른 인증 방식이 필요한 요청은 공개로 분류하지 않는다', () => {
  const api: OpenApiDocument = {
    ...spec,
    paths: {
      '/private': { get: { operationId: 'privateApi', security: [{ apiKey: [] }], responses: {} } },
    },
  };
  expect(() => publicOperations(api)).toThrow('privateApi');
});

it('파라미터 형식을 알 수 없으면 허용 목록을 생성하지 않는다', () => {
  const paths = { '/items/{key}': { get: { responses: {} } } };
  expect(() => buildProxyPattern({ ...spec, paths }, 'get')).toThrow('/items/{key}');
});
