import { describe, expect, it } from 'vitest';

import { clamp } from '@/features/fortune/utils/clamp';

describe('clamp', () => {
  it('범위 안의 값은 그대로 돌려준다', () => {
    expect(clamp(50, 0, 100)).toBe(50);
  });

  it('범위를 벗어난 값은 경계로 맞춘다', () => {
    expect(clamp(-5, 0, 100)).toBe(0);
    expect(clamp(150, 0, 100)).toBe(100);
  });
});
