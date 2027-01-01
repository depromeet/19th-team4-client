import type { MyPageSajuResponse, SajuAnalysisRequest } from '@moun/api/server';

import { isValidBirthDate } from '@/shared/utils/birth-date';
import { isValidBirthTime } from '@/shared/utils/birth-time';
import { isValidName } from '@/shared/utils/name';

export const NAME_MAX_LENGTH = 10;

/** 고칠 수 있는 개인 정보. 고민 분야는 여기서 묻지 않는다. */
export type SajuEditForm = Pick<MyPageSajuResponse, 'name' | 'gender' | 'calendarType'> & {
  /** YYYY.MM.DD */
  birthDate: string;
  /** 모르면 null */
  birthTime: string | null;
};
export type SajuProfile = Omit<SajuAnalysisRequest, 'requestKey' | 'concernCategory'>;

export function toEditForm(saju: MyPageSajuResponse): SajuEditForm {
  return {
    name: saju.name,
    gender: saju.gender,
    birthDate: saju.birthDate.replaceAll('-', '.'),
    calendarType: saju.calendarType,
    birthTime: saju.birthTime ?? null,
  };
}

export function toProfile(form: SajuEditForm, saved: MyPageSajuResponse): SajuProfile {
  const birthDate = form.birthDate.replaceAll('.', '-');
  return {
    name: form.name.trim().replace(/ +/g, ' '),
    gender: form.gender,
    birthDate,
    birthTime: form.birthTime,
    calendarType: form.calendarType,
    // 윤달을 고르는 칸이 없으므로, 날짜를 그대로 둔 경우에만 저장된 윤달을 지킨다.
    leapMonth: saved.leapMonth && form.calendarType === 'LUNAR' && birthDate === saved.birthDate,
  };
}

/** 저장된 정보와 달라진 것. 풀이에 쓰는 값(birth)이 바뀌면 저장 전에 한 번 더 묻는다. */
export function getChanges(form: SajuEditForm, saved: MyPageSajuResponse) {
  const next = toProfile(form, saved);
  const birth =
    next.gender !== saved.gender ||
    next.birthDate !== saved.birthDate ||
    next.calendarType !== saved.calendarType ||
    next.birthTime !== (saved.birthTime ?? null);
  return { birth, any: birth || next.name !== saved.name };
}

export function isValidForm({ name, birthDate, calendarType, birthTime }: SajuEditForm) {
  return (
    isValidName(name) &&
    isValidBirthDate(birthDate, calendarType) &&
    (birthTime === null || isValidBirthTime(birthTime))
  );
}
