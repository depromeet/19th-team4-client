import { describe, expect, it } from 'vitest';

import { peakQuarterIndex, splitQuarterGuidance } from './quarter-guidance';

describe('splitQuarterGuidance', () => {
  it('콜론 앞을 이름으로, 뒤를 내용으로 나눈다', () => {
    expect(splitQuarterGuidance('1분기: 기초를 다지세요. 서서히: 올리세요', 0)).toEqual([
      '1분기',
      '기초를 다지세요. 서서히: 올리세요',
    ]);
  });

  it('전각 콜론도 나눈다', () => {
    expect(splitQuarterGuidance('2분기：몰입하세요', 1)).toEqual(['2분기', '몰입하세요']);
  });

  it('콜론이 없거나 앞이 너무 길면 순서로 이름을 붙인다', () => {
    expect(splitQuarterGuidance('기초를 다지세요', 2)).toEqual(['3분기', '기초를 다지세요']);
    expect(splitQuarterGuidance('아주아주아주 긴 앞부분이 있는 문장: 내용', 0)[0]).toBe('1분기');
  });
});

describe('peakQuarterIndex', () => {
  it('가장 높은 분기의 순서를 돌려준다', () => {
    expect(peakQuarterIndex([58, 69, 60, 47])).toBe(1);
  });

  it('점수가 없으면 -1', () => {
    expect(peakQuarterIndex([])).toBe(-1);
  });
});
