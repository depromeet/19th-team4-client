import { describe, expect, it } from 'vitest';

import { formatMonthPeriod } from './month-period';

describe('formatMonthPeriod', () => {
  it('여러 달은 범위로 쓴다', () => {
    expect(formatMonthPeriod({ startMonth: 4, endMonth: 6 })).toBe('4 – 6월');
  });

  it('한 달이면 그 달만 쓴다', () => {
    expect(formatMonthPeriod({ startMonth: 6, endMonth: 6 })).toBe('6월');
  });
});
