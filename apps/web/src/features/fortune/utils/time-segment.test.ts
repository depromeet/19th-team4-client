import { getSegmentIndex, getTimeRatio } from '@/features/fortune/utils/time-segment';

const at = (hours: number, minutes = 0) => hours * 60 + minutes;

describe('getSegmentIndex', () => {
  it.each([
    [at(0), 0],
    [at(5, 59), 0],
    [at(6), 1],
    [at(9), 2],
    [at(12), 3],
    [at(16, 59), 3],
    [at(17), 4],
    [at(21), 5],
    [at(23, 59), 5],
  ])('%i분은 %i번째 구간', (minutes, expected) => {
    expect(getSegmentIndex(minutes)).toBe(expected);
  });
});

describe('getTimeRatio', () => {
  it('구간마다 같은 폭으로 보고 구간 안에서는 시간 비율로 옮긴다', () => {
    expect(getTimeRatio(at(0))).toBe(0);
    expect(getTimeRatio(at(3))).toBeCloseTo(0.5 / 6);
    // 낮(12~17시)의 가운데
    expect(getTimeRatio(at(14, 30))).toBeCloseTo(3.5 / 6);
    expect(getTimeRatio(at(23, 59))).toBeLessThan(1);
  });
});
