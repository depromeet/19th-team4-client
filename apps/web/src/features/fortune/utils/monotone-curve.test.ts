import { createMonotoneCurve } from '@/features/fortune/utils/monotone-curve';

describe('createMonotoneCurve', () => {
  const points = [
    { x: 0, y: 100 },
    { x: 50, y: 40 },
    { x: 100, y: 10 },
    { x: 150, y: 60 },
    { x: 200, y: 90 },
  ];

  it('주어진 점을 지난다', () => {
    const { getY } = createMonotoneCurve(points);
    points.forEach(({ x, y }) => expect(getY(x)).toBeCloseTo(y));
  });

  it('점 사이에서 이웃한 두 점의 범위를 벗어나지 않는다', () => {
    const { getY } = createMonotoneCurve(points);
    points.slice(1).forEach((end, i) => {
      const start = points[i] ?? end;
      const low = Math.min(start.y, end.y);
      const high = Math.max(start.y, end.y);
      for (let x = start.x; x <= end.x; x += 5) {
        expect(getY(x)).toBeGreaterThanOrEqual(low - 1e-9);
        expect(getY(x)).toBeLessThanOrEqual(high + 1e-9);
      }
    });
  });

  it('첫 점에서 시작하는 SVG 경로를 만든다', () => {
    expect(createMonotoneCurve(points).path).toMatch(/^M 0 100 C /);
  });
});
