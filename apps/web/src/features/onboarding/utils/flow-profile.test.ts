import { describe, expect, it } from 'vitest';

import { INITIAL_ONBOARDING_FORM } from '@/features/onboarding/constants';
import { getAnalyzingHref, toFlowProfile } from '@/features/onboarding/utils/flow-profile';

describe('toFlowProfile', () => {
  it('온보딩 입력값을 사주 분석 프로필 형식으로 바꾼다', () => {
    expect(
      toFlowProfile({
        ...INITIAL_ONBOARDING_FORM,
        name: ' 하늘 ',
        gender: 'female',
        birthDate: '2001.01.18',
        calendarType: 'lunar',
        birthTime: '21:05',
      }),
    ).toEqual({
      name: '하늘',
      gender: 'FEMALE',
      birth: { date: '2001-01-18', time: '21:05', calendar: 'LUNAR' },
    });
  });

  it('태어난 시간을 모르면 time 은 null 이다', () => {
    const profile = toFlowProfile({
      ...INITIAL_ONBOARDING_FORM,
      name: '하늘',
      gender: 'male',
      birthDate: '2001.01.18',
      isBirthTimeUnknown: true,
    });
    expect(profile?.birth.time).toBeNull();
  });
});

describe('getAnalyzingHref', () => {
  it('재물(wealth)은 money 토픽으로 보낸다', () => {
    expect(getAnalyzingHref('wealth')).toBe('/saju/analyzing?topic=money');
  });

  it('고민 분야를 건너뛰면 topic 이 없다', () => {
    expect(getAnalyzingHref(null)).toBe('/saju/analyzing');
  });
});
