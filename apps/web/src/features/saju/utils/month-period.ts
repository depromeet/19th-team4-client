import type { MonthPeriod } from '@moun/api/server';

export function monthPeriod({ startMonth, endMonth }: MonthPeriod) {
  return startMonth === endMonth ? `${startMonth}월` : `${startMonth}–${endMonth}월`;
}

/** 라이브 `concern.timing.periods`를 가운뎃점으로 잇는다. 예: 1월·8–9월 */
export function timingPeriods(periods: MonthPeriod[]) {
  return periods.map(monthPeriod).join('·');
}
