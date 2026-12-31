import { yearCurve, yearCurveStops } from './year-curve';

describe('yearCurve', () => {
  it('점수가 가장 높은 달이 가장 위에, 낮은 달이 가장 아래에 놓인다', () => {
    const { heights } = yearCurve([62, 78, 86, 78, 61, 53, 46, 37, 34, 46, 74, 90]);
    expect(Math.min(...heights)).toBe(heights[11]);
    expect(Math.max(...heights)).toBe(heights[8]);
  });

  it('점수가 모두 같으면 평평한 선이 된다', () => {
    const { path, heights } = yearCurve(Array<number>(12).fill(50));
    expect(new Set(heights).size).toBe(1);
    expect(path).not.toContain('NaN');
  });
});

it('좋은 달은 진하고 쉬어 갈 달은 옅으며, 위치는 왼쪽부터 놓인다', () => {
  const stops = yearCurveStops([3, 12], { startMonth: 8, endMonth: 10 });
  expect(stops.map(({ opacity }) => opacity)).toEqual([0.45, 1, 0.6, 0.16, 0.16, 1]);
  expect(stops.map(({ offset }) => offset)).toEqual(
    stops.map(({ offset }) => offset).sort((a, b) => a - b),
  );
});
