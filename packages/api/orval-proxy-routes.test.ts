import type { OpenApiDocument } from 'orval';
import { expect, it } from 'vitest';

import serverSpec from './openapi.server.json';
import { buildProxyPattern, getProxyMethods } from './orval-proxy-routes';
import transformServer from './orval-server-transformer';
import { proxyRoutes, publicRoutes } from './src/proxy/__generated__/routes';

it('체크인한 프록시 경로가 현재 서버 명세와 일치한다', async () => {
  const spec = await transformServer(structuredClone(serverSpec) as OpenApiDocument);
  for (const method of getProxyMethods()) {
    const key = method.toUpperCase();
    expect(proxyRoutes).toHaveProperty(key, buildProxyPattern(spec, method, 'bearer'));
    expect(publicRoutes).toHaveProperty(key, buildProxyPattern(spec, method, 'public'));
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
  const get = buildProxyPattern(spec, 'get', 'bearer');
  expect('items/42').toMatch(get);
  expect('items/abc').not.toMatch(get);
  expect('items/42/extra').not.toMatch(get);
  expect('optional').not.toMatch(get);
  expect('items/42').not.toMatch(buildProxyPattern(spec, 'put', 'bearer'));
  const post = buildProxyPattern(spec, 'post', 'bearer');
  expect('auth/login').not.toMatch(post);
  expect('saju/analyses').not.toMatch(post);
});

it('같은 태그에서도 메서드별 인증 설정으로 공개 경로와 보호 경로를 나누고 인증 API는 모두 제외한다', () => {
  const api: OpenApiDocument = {
    ...spec,
    paths: {
      '/notices': {
        get: { tags: ['news'], security: [], responses: {} },
        post: { tags: ['news'], responses: {} },
      },
      '/optional': { get: { security: [{ bearerAuth: [] }, {}], responses: {} } },
      '/auth/login': { post: { tags: ['auth'], security: [], responses: {} } },
    },
  };
  expect(buildProxyPattern(api, 'get', 'public')).toEqual(/^(?:notices|optional)$/);
  expect(buildProxyPattern(api, 'post', 'bearer')).toEqual(/^(?:notices)$/);
  expect('auth/login').not.toMatch(buildProxyPattern(api, 'post', 'public'));
  // 전역 인증이 없으면 공개 요청이다.
  const open = { ...api, security: undefined };
  expect('notices').toMatch(buildProxyPattern(open, 'post', 'public'));
});

it('문자열 경로는 명세의 형식과 맞을 때만 허용한다', () => {
  const get = publicRoutes.GET;
  const key = '3f2b6a1e-8c4d-4b7a-9e2f-1a2b3c4d5e6f';
  expect(`saju/analyses/${key}`).toMatch(get);
  expect(`saju/analyses/${key}/wish-suggestions`).toMatch(get);
  expect(`saju/analyses/${key}/other`).not.toMatch(get);
  expect('saju/analyses/reading-1').not.toMatch(get);
  expect('saju/analyses').toMatch(publicRoutes.POST);
});

it('다른 인증 방식이 필요한 요청은 공개로 분류하지 않는다', () => {
  const api: OpenApiDocument = {
    ...spec,
    paths: {
      '/private': { get: { operationId: 'privateApi', security: [{ apiKey: [] }], responses: {} } },
    },
  };
  expect(() => buildProxyPattern(api, 'get', 'public')).toThrow('privateApi');
});

it.each([undefined, '^.+$', '^[^x]+$', '[a-z]+'])(
  '파라미터 형식(%s)이 경로를 벗어날 수 있으면 허용 목록을 생성하지 않는다',
  (pattern) => {
    const parameters = [
      { name: 'key', in: 'path', required: true, schema: { type: 'string', pattern } },
    ];
    const paths = {
      '/items/{key}': { get: { parameters, responses: {} } },
    } as OpenApiDocument['paths'];
    expect(() => buildProxyPattern({ ...spec, paths }, 'get', 'bearer')).toThrow('/items/{key}');
  },
);
