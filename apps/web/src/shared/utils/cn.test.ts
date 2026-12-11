import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

import { cn } from './cn';

// 테스트는 apps/web 에서 돈다.
const theme = readFileSync(resolve('../../packages/tailwind-config/theme.css'), 'utf8');
const tokens = (namespace: string) =>
  [...theme.matchAll(new RegExp(`^\\s*--${namespace}-([\\w-]+?):`, 'gm'))]
    .map(([, name]) => name!)
    .filter((name) => !name.includes('--'));

describe('cn', () => {
  it('조건부 클래스를 합치고, 충돌하는 클래스는 뒤의 것만 남긴다', () => {
    expect(cn('px-4 py-2', false, null, 'px-6')).toBe('py-2 px-6');
  });

  it.each(tokens('text'))('글자 크기 text-%s 는 글자 색과 충돌하지 않는다', (size) => {
    expect(cn(`text-${size}`, 'text-label-normal')).toBe(`text-${size} text-label-normal`);
    expect(cn('text-caption', `text-${size}`)).toBe(`text-${size}`);
  });

  it.each(tokens('radius'))('radius rounded-%s 는 다른 radius 를 덮는다', (radius) => {
    expect(cn('rounded-full', `rounded-${radius}`)).toBe(`rounded-${radius}`);
  });
});
