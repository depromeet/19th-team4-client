import type { FlowDraft } from '@/shared/stores/flow-draft';
import type { ConcernCategory, OnboardingForm } from '@/features/onboarding/types';

type FlowProfile = NonNullable<FlowDraft['profile']>;

/** 고민 분야 → 사주 분석 URL 의 topic (/saju/analyzing?topic=…) */
const CONCERN_TOPIC_SLUG = {
  love: 'love',
  career: 'career',
  wealth: 'money',
  study: 'study',
  health: 'health',
  relationship: 'relationship',
} as const satisfies Record<ConcernCategory, string>;

/** 온보딩 입력값을 사주 분석 화면이 읽는 프로필 형식으로 바꾼다. (이름 앞뒤 공백 제거, 시간 모름이면 time=null) */
export function toFlowProfile(form: OnboardingForm): FlowProfile | null {
  if (!form.gender) {
    return null;
  }

  return {
    name: form.name.trim(),
    gender: form.gender === 'female' ? 'FEMALE' : 'MALE',
    birth: {
      date: form.birthDate.replaceAll('.', '-'),
      time: form.isBirthTimeUnknown || !form.birthTime ? null : form.birthTime,
      calendar: form.calendarType === 'lunar' ? 'LUNAR' : 'SOLAR',
    },
  };
}

/** 사주 분석 로딩 화면 주소 (고민 분야를 건너뛰면 topic 없이) */
export function getAnalyzingHref(concern: ConcernCategory | null) {
  return concern
    ? (`/saju/analyzing?topic=${CONCERN_TOPIC_SLUG[concern]}` as const)
    : ('/saju/analyzing' as const);
}
