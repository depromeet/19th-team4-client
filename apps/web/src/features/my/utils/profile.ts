import type { MyPageSajuResponse } from '@moun/api/server';

const GENDER = { FEMALE: '여성', MALE: '남성' } as const;
const CALENDAR = { SOLAR: '양력', LUNAR: '음력' } as const;

/** 생년월일 한 줄. 예) 2001.01.18 21:05 · 양력 · 여성 */
export function birthLine({
  birthDate,
  birthTime,
  calendarType,
  gender,
}: Pick<MyPageSajuResponse, 'birthDate' | 'birthTime' | 'calendarType' | 'gender'>) {
  const date = birthDate.replaceAll('-', '.');
  const when = birthTime ? `${date} ${birthTime}` : `${date} (시간 모름)`;
  return [when, CALENDAR[calendarType], GENDER[gender]].join(' · ');
}
