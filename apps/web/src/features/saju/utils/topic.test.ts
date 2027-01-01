import { analysisSteps, concernCategoryFromSlug, concernLabelFromTiming } from './topic';

describe('concernCategoryFromSlug', () => {
  it('URL 값을 API 값으로 바꾼다', () => {
    expect(concernCategoryFromSlug('career')).toBe('CAREER');
    expect(concernCategoryFromSlug('money')).toBe('WEALTH');
    expect(concernCategoryFromSlug(null)).toBeNull();
  });
});

describe('concernLabelFromTiming', () => {
  it('타일 문구에서 분야별 운 이름을 찾고, 모르는 문구면 비운다', () => {
    expect(concernLabelFromTiming('취업운이 열리는 때')).toBe('취업운');
    expect(concernLabelFromTiming('가장 좋은 시기')).toBeUndefined();
    expect(concernLabelFromTiming(undefined)).toBeUndefined();
  });
});

describe('analysisSteps', () => {
  it('마지막 단계는 고민 분야에 맞춘다', () => {
    expect(analysisSteps('CAREER', 2027)).toEqual([
      '타고난 기운 읽기',
      '지난 1년 돌아보기',
      '2027년 흐름 그리기',
      '취업운 먼저 살펴보기',
    ]);
    expect(analysisSteps(null, 2027).at(-1)).toBe('올해 운 먼저 살펴보기');
  });
});
