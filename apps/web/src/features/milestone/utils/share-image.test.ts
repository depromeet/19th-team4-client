import { describe, expect, it } from 'vitest';

import { exportScale, shareFileName } from './share-image';

describe('exportScale', () => {
  it('보통은 3배로 저장한다', () => {
    expect(exportScale(272, 340)).toBe(3);
    expect(exportScale(402, 900)).toBe(3);
  });

  it('긴 이미지는 iOS canvas 한도(한 변 16000px, 넓이 1600만 px) 안으로 줄인다', () => {
    for (const height of [3000, 8000, 16_000, 40_000]) {
      const scale = exportScale(402, height);
      expect(402 * height * scale ** 2).toBeLessThanOrEqual(16_000_000 + 1);
      expect(height * scale).toBeLessThanOrEqual(16_000 + 1e-6);
    }
  });
});

it('파일 이름에 높이와 종류를 넣는다', () => {
  expect(shareFileName('20cm', 'card')).toBe('moun-20cm-card.png');
  expect(shareFileName('1.8m', 'long')).toBe('moun-1.8m-long.png');
});
