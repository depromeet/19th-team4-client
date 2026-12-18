import { analysisSteps, bestPeriodLabel, concernCategoryFromSlug } from './topic';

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

describe('bestPeriodLabel', () => {
  it('분야별 Hero 타일 라벨을 만든다', () => {
    expect(bestPeriodLabel('CAREER')).toBe('취업운이 열리는 때');
    expect(bestPeriodLabel('STUDY')).toBe('시험운이 열리는 때');
    expect(bestPeriodLabel('HEALTH')).toBe('회복이 시작되는 때');
  });
});
