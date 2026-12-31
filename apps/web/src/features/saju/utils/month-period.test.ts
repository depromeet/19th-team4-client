import { monthPeriod } from './month-period';

describe('monthPeriod', () => {
  it('같은 달이면 한 달만 적는다', () => {
    expect(monthPeriod({ startMonth: 6, endMonth: 6 })).toBe('6월');
  });

  it('다른 달이면 구간으로 잇는다', () => {
    expect(monthPeriod({ startMonth: 4, endMonth: 6 })).toBe('4–6월');
  });
});
