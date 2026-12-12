import { analysisSteps, concernCategoryFromSlug } from './topic';

describe('concernCategoryFromSlug', () => {
  it('URL 값을 API 값으로 바꾼다', () => {
    expect(concernCategoryFromSlug('career')).toBe('CAREER');
    expect(concernCategoryFromSlug('money')).toBe('WEALTH');
    expect(concernCategoryFromSlug(null)).toBeNull();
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
