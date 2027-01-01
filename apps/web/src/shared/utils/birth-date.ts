import type { SajuAnalysisRequestCalendarType as CalendarType } from '@moun/api/server';

import { FIELD_MESSAGES } from '@/shared/utils/profile-field';

const MIN_BIRTH_YEAR = 1900;
const MAX_LUNAR_DAY = 30;

const lunarFormatter = new Intl.DateTimeFormat('en-u-ca-chinese', {
  year: 'numeric',
  month: 'numeric',
  day: 'numeric',
});

/**
 * 날짜를 음력 기준 비교 키(연·월·일)로 바꾼다.
 * 윤달은 같은 번호의 평달 바로 뒤로 정렬한다. (입력은 윤달 여부를 알 수 없어 평달로 취급)
 */
function getLunarDateKey(date: Date): number {
  const parts = lunarFormatter.formatToParts(date);
  const read = (type: string) => parts.find((part) => part.type === type)?.value ?? '';
  const month = Number.parseInt(read('month'), 10);
  const isLeapMonth = read('month').endsWith('bis');
  return (
    Number(read('relatedYear')) * 10000 +
    (month * 2 + (isLeapMonth ? 1 : 0)) * 100 +
    Number(read('day'))
  );
}

/**
 * 생년월일 검증 결과.
 * - incomplete: 아직 8자리를 다 입력하지 않음 (오류 문구 없이 다음 버튼만 비활성)
 * - out-of-range: 만세력 지원 범위(1900.01.01~) 밖
 * - nonexistent: 없는 날짜 (월 1~12, 일은 해당 월 말일까지)
 * - future: 오늘 이후 날짜
 */
export type BirthDateStatus = 'valid' | 'incomplete' | 'out-of-range' | 'nonexistent' | 'future';

/**
 * YYYY.MM.DD 를 검증한다.
 * 음력은 윤달·월별 일수를 알 수 없어 1~30일 범위만 확인한다. (윤달 여부는 서버 만세력에서 확인)
 */
export function getBirthDateStatus(
  value: string,
  calendarType: CalendarType,
  today: Date = new Date(),
): BirthDateStatus {
  const match = /^(\d{4})\.(\d{2})\.(\d{2})$/.exec(value);
  if (!match) {
    return 'incomplete';
  }

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);

  if (year < MIN_BIRTH_YEAR) {
    return 'out-of-range';
  }
  if (month < 1 || month > 12 || day < 1) {
    return 'nonexistent';
  }

  if (calendarType === 'LUNAR') {
    if (day > MAX_LUNAR_DAY) {
      return 'nonexistent';
    }
  } else {
    // Date 가 자동으로 넘김 처리한 경우(예: 2월 30일)는 없는 날짜다
    const date = new Date(year, month - 1, day);
    if (date.getMonth() !== month - 1 || date.getDate() !== day) {
      return 'nonexistent';
    }
  }

  // 음력 입력은 오늘도 음력으로 바꿔 같은 달력끼리 비교한다.
  if (calendarType === 'LUNAR') {
    return year * 10000 + month * 200 + day <= getLunarDateKey(today) ? 'valid' : 'future';
  }

  const todayKey = today.getFullYear() * 10000 + (today.getMonth() + 1) * 100 + today.getDate();
  return year * 10000 + month * 100 + day <= todayKey ? 'valid' : 'future';
}

export function isValidBirthDate(
  value: string,
  calendarType: CalendarType,
  today: Date = new Date(),
): boolean {
  return getBirthDateStatus(value, calendarType, today) === 'valid';
}

/** 8자리를 다 쓴 날짜의 오류 문구. 쓰는 중이거나 맞으면 undefined */
export function birthDateError(value: string, calendarType: CalendarType): string | undefined {
  switch (getBirthDateStatus(value, calendarType)) {
    case 'nonexistent':
      return FIELD_MESSAGES.birthDateNonexistent;
    case 'future':
      return FIELD_MESSAGES.birthDateFuture;
    case 'out-of-range':
      return FIELD_MESSAGES.birthDateOutOfRange;
  }
}
