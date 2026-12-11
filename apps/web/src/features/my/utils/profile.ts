import type { Me } from '@moun/api';

const GENDER = { FEMALE: '여성', MALE: '남성' } as const;
const CALENDAR = { SOLAR: '양력', LUNAR: '음력' } as const;
export const LOGIN_PROVIDER = { KAKAO: '카카오', APPLE: '애플', NAVER: '네이버' } as const;

/** 생년월일 한 줄. 예) 2001.01.18 21:05 · 양력 · 여성 */
export function birthLine({ birth, gender }: Pick<Me, 'birth' | 'gender'>) {
  const date = birth.date.replaceAll('-', '.');
  const when = birth.time ? `${date} ${birth.time}` : `${date} (시간 모름)`;
  return [when, CALENDAR[birth.calendar], GENDER[gender]].join(' · ');
}
