import { concernCategoryFromTiming } from './concern';

describe('concernCategoryFromTiming', () => {
  it('타일 문구에서 분야를 찾고, 모르는 문구면 비운다', () => {
    expect(concernCategoryFromTiming('취업운이 열리는 때')).toBe('CAREER');
    expect(concernCategoryFromTiming('가장 좋은 시기')).toBeUndefined();
    expect(concernCategoryFromTiming(undefined)).toBeUndefined();
  });
});
