import type {
  SajuAnalysisRequestCalendarType as CalendarType,
  SajuAnalysisRequestGender as Gender,
} from '@moun/api/server';

export const GENDER_OPTIONS: readonly { value: Gender; label: string }[] = [
  { value: 'FEMALE', label: '여성' },
  { value: 'MALE', label: '남성' },
];

export const CALENDAR_OPTIONS: readonly { value: CalendarType; label: string }[] = [
  { value: 'SOLAR', label: '양력' },
  { value: 'LUNAR', label: '음력' },
];

/** 입력칸 오류 문구 (Figma 에러 · 상태 케이스) */
export const FIELD_MESSAGES = {
  nameInvalid: '한글·영문만 입력할 수 있어요',
  birthDateNonexistent: '존재하지 않는 날짜예요',
  birthDateFuture: '오늘 이후 날짜는 입력할 수 없어요',
  birthDateOutOfRange: '1900년 1월 1일 이후로 입력해주세요',
  birthTimeOutOfRange: '00:00부터 23:59 사이로 입력해주세요',
} as const;
