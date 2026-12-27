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

export function publicOperations(spec: OpenApiDocument) {
  const operationMethods = [...getProxyMethods(), 'patch', 'head', 'options', 'trace'] as const;
  const operations: Record<string, { mutator: { path: string; name: string } }> = {};
  for (const [path, item] of Object.entries(spec.paths ?? {})) {
    for (const method of operationMethods) {
      const operation = item?.[method];
      if (!operation || accessFor(spec, operation) !== 'public') continue;
      if (!operation.operationId) throw new Error(`Missing operationId: ${method} ${path}`);

      const name = operation.tags?.includes('saju') ? 'publicSajuHttp' : 'publicHttp';
      operations[operation.operationId] = { mutator: { path: './src/http.ts', name } };
    }
  }
  return operations;
}

export function buildProxyPattern(
  spec: OpenApiDocument,
  method: ReturnType<typeof getProxyMethods>[number],
) {
  const paths: string[] = [];
  for (const [path, item] of Object.entries(spec.paths ?? {})) {
    const operation = item?.[method];
    if (!operation || accessFor(spec, operation) !== 'bearer') continue;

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
        if (schema && typeof schema === 'object' && 'type' in schema && schema.type === 'integer')
          return '\\d+';
        throw new Error(`Expected an integer path parameter: ${method} ${path}`);
      });
    paths.push(segments.join('/'));
  }
  return paths.length ? new RegExp(`^(?:${paths.sort().join('|')})$`) : /(?!)/;
}

export async function writeProxyRoutes(spec: OpenApiDocument) {
  const entries = getProxyMethods().map(
    (method) => `  ${method.toUpperCase()}: ${buildProxyPattern(spec, method)},`,
  );
  const directory = new URL('./src/proxy/__generated__/', import.meta.url);
  await mkdir(directory, { recursive: true });
  await writeFile(
    new URL('routes.ts', directory),
    `// Generated from openapi.server.json by Orval. Do not edit.\nexport const proxyRoutes = {\n${entries.join('\n')}\n};\n`,
  );
}
