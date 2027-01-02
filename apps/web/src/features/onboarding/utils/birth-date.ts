import type { CalendarType } from '@/features/onboarding/types';

const MIN_BIRTH_YEAR = 1900;
const MAX_LUNAR_DAY = 30;
const DAY_MS = 24 * 60 * 60 * 1000;
/** 한국은 서머타임이 없어 UTC+9 로 고정이다 */
const KST_OFFSET_MS = 9 * 60 * 60 * 1000;

const lunarFormatter = new Intl.DateTimeFormat('en-u-ca-dangi', {
  timeZone: 'UTC',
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

/** 음력에 30일까지 있는 달인지. 윤달 여부는 입력받지 않으므로 평달·윤달 중 하나만 맞아도 통과한다 */
function hasThirtiethDay(year: number, month: number): boolean {
  // 음력 날짜는 같은 숫자의 양력 날짜보다 늦어도 석 달 안에 온다
  const start = Date.UTC(year, month - 1, 30);
  return Array.from({ length: 90 }, (_, offset) =>
    getLunarDateKey(new Date(start + offset * DAY_MS)),
  )
    .map((key) => [Math.floor(key / 10000), Math.floor((key % 10000) / 200), key % 100])
    .some(([y, m, d]) => y === year && m === month && d === 30);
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
 * 음력은 30일이 있는 달인지까지 확인한다. 오늘은 한국 시간 기준이다.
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
    if (day > MAX_LUNAR_DAY || (day === MAX_LUNAR_DAY && !hasThirtiethDay(year, month))) {
      return 'nonexistent';
    }
  } else {
    // Date 가 자동으로 넘김 처리한 경우(예: 2월 30일)는 없는 날짜다
    const date = new Date(year, month - 1, day);
    if (date.getMonth() !== month - 1 || date.getDate() !== day) {
      return 'nonexistent';
    }
  }

  const now = new Date(today.getTime() + KST_OFFSET_MS);
  // 음력 입력은 오늘도 음력으로 바꿔 같은 달력끼리 비교한다.
  if (calendarType === 'LUNAR') {
    return year * 10000 + month * 200 + day <= getLunarDateKey(now) ? 'valid' : 'future';
  }

  const todayKey = now.getUTCFullYear() * 10000 + (now.getUTCMonth() + 1) * 100 + now.getUTCDate();
  return year * 10000 + month * 100 + day <= todayKey ? 'valid' : 'future';
}

export function isValidBirthDate(
  value: string,
  calendarType: CalendarType,
  today: Date = new Date(),
): boolean {
  return getBirthDateStatus(value, calendarType, today) === 'valid';
}
