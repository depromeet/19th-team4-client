import {
  formatHeight,
  MAX_STONE_MM,
  MIN_STONE_MM,
  stoneHeightMm,
  towerHeightMm,
} from '@/shared/utils/tower-height';

describe('formatHeight', () => {
  it('1m 미만은 cm 소수 첫째 자리까지, 끝자리 0 은 뺀다', () => {
    expect(formatHeight(196)).toBe('19.6cm');
    expect(formatHeight(300)).toBe('30cm');
    expect(formatHeight(25)).toBe('2.5cm');
    expect(formatHeight(999)).toBe('99.9cm');
  });

  it('1m 부터는 m 소수 둘째 자리까지 버리고, 끝자리 0 은 뺀다', () => {
    expect(formatHeight(1000)).toBe('1m');
    expect(formatHeight(1846)).toBe('1.84m');
    expect(formatHeight(1800)).toBe('1.8m');
    expect(formatHeight(1809)).toBe('1.8m');
    expect(formatHeight(5000)).toBe('5m');
    expect(formatHeight(3219)).toBe('3.21m');
  });
});

describe('stoneHeightMm', () => {
  it('2.5~3cm 를 0.1cm 단위로 고르고, 같은 돌은 늘 같다', () => {
    const heights = Array.from({ length: 600 }, (_, id) => stoneHeightMm({ id }));
    expect(Math.min(...heights)).toBe(MIN_STONE_MM);
    expect(Math.max(...heights)).toBe(MAX_STONE_MM);
    expect(heights.every(Number.isInteger)).toBe(true);
    expect(stoneHeightMm({ id: 42 })).toBe(stoneHeightMm({ id: 42 }));
    // 평균은 디자인이 날짜를 계산한 2.75cm 근처다.
    const average = heights.reduce((a, b) => a + b, 0) / heights.length;
    expect(average).toBeGreaterThan(26.5);
    expect(average).toBeLessThan(28.5);
  });

  it('돌탑 높이는 쌓은 돌 높이의 합이다', () => {
    const stones = [{ id: 1 }, { id: 2 }, { id: 3 }];
    expect(towerHeightMm(stones)).toBe(stones.reduce((sum, s) => sum + stoneHeightMm(s), 0));
    expect(towerHeightMm([])).toBe(0);
  });
});
