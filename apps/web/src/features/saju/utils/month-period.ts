import type { MonthPeriod } from '@moun/api/server';

export function monthPeriod({ startMonth, endMonth }: MonthPeriod) {
  return startMonth === endMonth ? `${startMonth}월` : `${startMonth}–${endMonth}월`;
}
