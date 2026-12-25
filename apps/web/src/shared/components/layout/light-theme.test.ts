import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

import { expect, test } from 'vitest';

/** 선택자 블록 안의 선언만 주석을 빼고 모은다 */
function readDeclarations(path: string, selector: string) {
  const css = readFileSync(resolve(process.cwd(), path), 'utf8');
  const body = css.split(`${selector} {`)[1]?.split('}')[0] ?? '';
  return body
    .replace(/\/\*.*?\*\//gs, '')
    .split(';')
    .map((line) => line.trim())
    .filter(Boolean);
}

test('라이트 고정 화면의 토큰은 시스템 라이트 토큰과 같다', () => {
  const system = readDeclarations(
    '../../packages/tailwind-config/theme.css',
    ":root:not(:has([data-theme='dark']))",
  );
  expect(system.length).toBeGreaterThan(20);
  expect(readDeclarations('src/app/globals.css', ":root:has([data-theme='light'])")).toEqual(
    system,
  );
});
