import { describe, expect, it } from 'vitest';

import { exportScale, gaussianBlur, shareFileName } from './share-image';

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

describe('gaussianBlur', () => {
  const image = (width: number, height: number, fill: (x: number, y: number) => number) => {
    const data = new Uint8ClampedArray(width * height * 4);
    for (let y = 0; y < height; y++)
      for (let x = 0; x < width; x++) {
        const i = (y * width + x) * 4;
        data.fill(fill(x, y), i, i + 3);
        data[i + 3] = 255;
      }
    return { width, height, data, colorSpace: 'srgb' } as ImageData;
  };

  it('고른 색은 그대로 두고, 가장자리도 어두워지지 않는다', () => {
    const flat = image(12, 9, () => 200);
    gaussianBlur(flat, 3);
    expect(new Set(flat.data)).toEqual(new Set([200, 255]));
  });

  it('점 하나를 대칭으로 퍼뜨리고 밝기 합은 지킨다', () => {
    const dot = image(41, 41, (x, y) => (x === 20 && y === 20 ? 255 : 0));
    gaussianBlur(dot, 4);
    const at = (x: number, y: number) => dot.data[(y * 41 + x) * 4]!;
    expect(at(20, 20)).toBeLessThan(10);
    expect(at(16, 20)).toBe(at(24, 20));
    expect(at(20, 16)).toBe(at(20, 24));
    let sum = 0;
    for (let i = 0; i < dot.data.length; i += 4) sum += dot.data[i]!;
    expect(sum).toBeGreaterThan(200);
    expect(sum).toBeLessThan(310);
  });
});
