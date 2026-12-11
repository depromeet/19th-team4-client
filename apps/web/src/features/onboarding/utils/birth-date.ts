import type { CalendarType } from '@/features/onboarding/types';

const MIN_BIRTH_YEAR = 1900;
const MAX_LUNAR_DAY = 30;

/**
 * 생년월일 검증 결과.
 * - incomplete: 아직 8자리를 다 입력하지 않음 (오류 문구 없이 다음 버튼만 비활성)
 * - out-of-range: 만세력 지원 범위(1900.01.01~) 밖
 * - nonexistent: 없는 날짜 (월 1~12, 일은 해당 월 말일까지)
 * - future: 오늘 이후 날짜
 */
export type BirthDateStatus = 'valid' | 'incomplete' | 'out-of-range' | 'nonexistent' | 'future';

/** 입력값에서 숫자만 남겨 YYYY.MM.DD 형태로 이어 붙인다. (입력 중인 값도 그대로 포맷) */
export function formatBirthDateInput(value: string): string {
  const digits = value.replace(/\D/g, '').slice(0, 8);

  if (digits.length <= 4) {
    return digits;
  }
  if (digits.length <= 6) {
    return `${digits.slice(0, 4)}.${digits.slice(4)}`;
  }
  return `${digits.slice(0, 4)}.${digits.slice(4, 6)}.${digits.slice(6)}`;
}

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

  if (calendarType === 'lunar') {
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
