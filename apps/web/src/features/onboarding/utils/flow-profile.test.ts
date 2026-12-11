import { describe, expect, it } from 'vitest';

import { INITIAL_ONBOARDING_FORM } from '@/features/onboarding/constants';
import { toFlowProfile } from '@/features/onboarding/utils/flow-profile';

describe('toFlowProfile', () => {
  it('온보딩 입력값을 사주 분석 프로필 형식으로 바꾼다', () => {
    expect(
      toFlowProfile({
        ...INITIAL_ONBOARDING_FORM,
        name: ' Sky  Kim ',
        gender: 'FEMALE',
        birthDate: '2001.01.18',
        calendarType: 'LUNAR',
        birthTime: '21:05',
      }),
    ).toEqual({
      name: 'Sky Kim',
      gender: 'FEMALE',
      birthDate: '2001-01-18',
      birthTime: '21:05',
      calendarType: 'LUNAR',
    });
  });

  it('태어난 시간을 모르면 birthTime 은 null 이다', () => {
    const profile = toFlowProfile({
      ...INITIAL_ONBOARDING_FORM,
      name: '하늘',
      gender: 'MALE',
      birthDate: '2001.01.18',
      birthTime: null,
    });
    expect(profile?.birthTime).toBeNull();
  });
});
