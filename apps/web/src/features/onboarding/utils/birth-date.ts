import type { CalendarType } from '@/features/onboarding/types';

import { LUNAR_YEARS } from './lunar-years';

const MIN_BIRTH_YEAR = 1900;

export function hasLeapMonth(value: string) {
  const year = Number(value.slice(0, 4));
  const month = Number(value.slice(5, 7));
  const data = LUNAR_YEARS[year - MIN_BIRTH_YEAR];
  return !!data && !!month && ((data >> 12) & 15) === month;
}

// 서버 KoreanLunarCalendar와 같은 표에서 평달(하위 12비트), 윤달, 연간 일수를 읽는다.
function lunarToSolar(year: number, month: number, day: number, leap: boolean) {
  const index = year - MIN_BIRTH_YEAR;
  const data = LUNAR_YEARS[index];
  if (!data) return;
  const leapMonth = (data >> 12) & 15;
  const monthDays = (m: number) => 29 + ((data >> (12 - m)) & 1);
  const leapDays = 29 + ((data >> 16) & 1);
  if (leap && leapMonth !== month) return;
  if (day > (leap ? leapDays : monthDays(month))) return;
  // 표의 기준일은 음력 1900년 1월 1일(양력 1월 31일)이다.
  let offset = day - 1;
  for (const previous of LUNAR_YEARS.slice(0, index)) offset += (previous >> 17) & 511;
  for (let m = 1; m < month; m++) offset += monthDays(m);
  if (leap) offset += monthDays(month);
  else if (leapMonth && leapMonth < month) offset += leapDays;
  return new Date(1900, 0, 31 + offset);
}

export type BirthDateStatus = 'valid' | 'incomplete' | 'out-of-range' | 'nonexistent' | 'future';

export function getBirthDateStatus(
  value: string,
  calendarType: CalendarType,
  { leapMonth = false, today = new Date() }: { leapMonth?: boolean; today?: Date } = {},
): BirthDateStatus {
  const match = /^(\d{4})\.(\d{2})\.(\d{2})$/.exec(value);
  if (!match) return 'incomplete';

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);

  if (year < MIN_BIRTH_YEAR) return 'out-of-range';
  if (month < 1 || month > 12 || day < 1) return 'nonexistent';
  if (year > today.getFullYear()) return 'future';
  const date =
    calendarType === 'LUNAR'
      ? lunarToSolar(year, month, day, leapMonth)
      : new Date(year, month - 1, day);
  if (!date || (calendarType === 'SOLAR' && date.getMonth() !== month - 1)) return 'nonexistent';
  return date > today ? 'future' : 'valid';
}
