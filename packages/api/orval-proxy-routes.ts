import { mkdir, writeFile } from 'node:fs/promises';

import type { OpenApiDocument, OpenApiOperationObject } from 'orval';

export function getProxyMethods() {
  return ['get', 'post', 'put', 'delete'] as const;
}

function accessFor(spec: OpenApiDocument, operation: OpenApiOperationObject) {
  if (operation.tags?.includes('auth')) return 'auth';

  // 선언이 없으면 전역 인증을 상속하고, 빈 배열이나 익명 접근 옵션이 있으면 공개 요청이다.
  const security = operation.security ?? spec.security;
  if (!security?.length || security.some((rule) => Object.keys(rule).length === 0)) return 'public';
  if (security.every((rule) => Object.keys(rule).length === 1 && Array.isArray(rule.bearerAuth)))
    return 'bearer';

  throw new Error(`Unsupported API security: ${operation.operationId}`);
}

export function buildProxyPattern(
  spec: OpenApiDocument,
  method: ReturnType<typeof getProxyMethods>[number],
  access: 'bearer' | 'public',
) {
  const paths: string[] = [];
  for (const [path, item] of Object.entries(spec.paths ?? {})) {
    const operation = item?.[method];
    if (!operation || accessFor(spec, operation) !== access) continue;

    const parameters = [...(operation.parameters ?? []), ...(item.parameters ?? [])];
    const segments = path
      .slice(1)
      .split('/')
      .map((segment) => {
        if (/^[a-zA-Z0-9_-]+$/.test(segment)) return segment;
        const name = /^\{([^{}]+)\}$/.exec(segment)?.[1];
        if (!name) throw new Error(`Unsupported proxy path: ${method} ${path}`);
        const parameter = parameters.find((p) => 'in' in p && p.in === 'path' && p.name === name);
        const schema = parameter && 'schema' in parameter && parameter.schema;
        if (schema && typeof schema === 'object' && 'type' in schema) {
          if (schema.type === 'integer') return '\\d+';
          // 경로 구분자까지 맞을 수 있는 패턴은 받지 않는다. (UUID처럼 문자 집합과 반복만 허용)
          const pattern = /^\^([\w{}[\]-]+)\$$/.exec(String(schema.pattern))?.[1];
          if (schema.type === 'string' && pattern) return pattern;
        }
        throw new Error(`Unsupported path parameter: ${method} ${path}`);
      });
    paths.push(segments.join('/'));
  }
  return paths.length ? new RegExp(`^(?:${paths.sort().join('|')})$`) : /(?!)/;
}

export async function writeProxyRoutes(spec: OpenApiDocument) {
  const routes = (access: 'bearer' | 'public') =>
    getProxyMethods()
      .map((method) => `  ${method.toUpperCase()}: ${buildProxyPattern(spec, method, access)},\n`)
      .join('');
  const directory = new URL('./src/proxy/__generated__/', import.meta.url);
  await mkdir(directory, { recursive: true });
  await writeFile(
    new URL('routes.ts', directory),
    `// Generated from openapi.server.json by Orval. Do not edit.\nexport const proxyRoutes = {\n${routes('bearer')}};\n\nexport const publicRoutes = {\n${routes('public')}};\n`,
  );
}
