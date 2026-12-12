import { formatFortuneDate } from '@/features/fortune/utils/format-fortune-date';

describe('formatFortuneDate', () => {
  it('월·일·요일로 표기한다', () => {
    expect(formatFortuneDate('2026-11-26')).toBe('11월 26일 목요일');
    expect(formatFortuneDate('2026-01-04')).toBe('1월 4일 일요일');
  });
});
