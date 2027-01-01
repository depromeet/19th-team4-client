import type { MyPageSajuResponse } from '@moun/api/server';

import { getChanges, isValidForm, toEditForm, toProfile } from './saju-edit';

const saved: MyPageSajuResponse = {
  name: '하늘',
  gender: 'FEMALE',
  birthDate: '2001-01-18',
  calendarType: 'LUNAR',
  leapMonth: true,
  birthTime: null,
};
const form = toEditForm(saved);

describe('getChanges', () => {
  it('그대로이거나 이름 앞뒤 공백만 다르면 바뀐 것이 없다', () => {
    expect(getChanges(form, saved)).toEqual({ birth: false, any: false });
    expect(getChanges({ ...form, name: ' 하늘 ' }, saved).any).toBe(false);
  });

  it('이름만 바꾼 것과 사주가 바뀐 것을 구분한다', () => {
    expect(getChanges({ ...form, name: '바다' }, saved)).toEqual({ birth: false, any: true });
    for (const patch of [
      { gender: 'MALE' },
      { birthDate: '2001.01.19' },
      { calendarType: 'SOLAR' },
      { birthTime: '21:05' },
    ] as const)
      expect(getChanges({ ...form, ...patch }, saved).birth).toBe(true);
  });
});

it('날짜와 달력을 그대로 둔 경우에만 윤달을 지킨다', () => {
  expect(toProfile({ ...form, name: '바다' }, saved).leapMonth).toBe(true);
  expect(toProfile({ ...form, birthDate: '2001.01.19' }, saved).leapMonth).toBe(false);
  expect(toProfile({ ...form, calendarType: 'SOLAR' }, saved).leapMonth).toBe(false);
});

it('모든 칸이 맞아야 저장할 수 있고, 시간은 모름이어도 된다', () => {
  expect(isValidForm(form)).toBe(true);
  expect(isValidForm({ ...form, name: '하늘2!' })).toBe(false);
  expect(isValidForm({ ...form, birthDate: '2001.01.3' })).toBe(false);
  expect(isValidForm({ ...form, birthTime: '' })).toBe(false);
  expect(isValidForm({ ...form, birthTime: '25:70' })).toBe(false);
});
