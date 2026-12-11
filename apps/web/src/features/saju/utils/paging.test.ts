import { describe, expect, it } from 'vitest';

import { sectionIndexAt, sectionRanges, settleTarget } from './paging';

// 화면 높이 800, 장 높이 1000 · 1200 · 600 (마지막 장은 화면보다 짧다)
const ranges = sectionRanges(
  [
    { top: 0, height: 1000 },
    { top: 1000, height: 1200 },
    { top: 2200, height: 600 },
  ],
  800,
  2000,
);

describe('sectionRanges', () => {
  it('장 끝은 장의 아래 가장자리가 화면 아래에 닿는 위치이고, 문서 끝을 넘지 않는다', () => {
    expect(ranges).toEqual([
      { top: 0, end: 200 },
      { top: 1000, end: 1400 },
      { top: 2000, end: 2000 },
    ]);
  });
});

describe('sectionIndexAt', () => {
  it('지금 위치가 속한 장을 찾는다', () => {
    expect(sectionIndexAt(ranges, 0)).toBe(0);
    expect(sectionIndexAt(ranges, 600)).toBe(0);
    expect(sectionIndexAt(ranges, 1000)).toBe(1);
    expect(sectionIndexAt(ranges, 2000)).toBe(2);
  });
});

describe('settleTarget', () => {
  it('장 안이면 그대로 둔다', () => {
    expect(settleTarget(ranges, 1, 1200)).toBeNull();
  });
  it('경계를 충분히 넘으면 다음 장, 조금만 넘으면 원래 장 끝으로', () => {
    expect(settleTarget(ranges, 0, 200 + 100)).toBe(1000);
    expect(settleTarget(ranges, 0, 200 + 40)).toBe(200);
  });
  it('위로 충분히 넘으면 앞 장의 끝, 조금만 넘으면 이 장의 처음으로', () => {
    expect(settleTarget(ranges, 1, 1000 - 100)).toBe(200);
    expect(settleTarget(ranges, 1, 1000 - 40)).toBe(1000);
  });
  it('마지막 장 뒤로는 붙을 곳이 없다', () => {
    expect(settleTarget(ranges, 2, 2100)).toBeNull();
  });
});
