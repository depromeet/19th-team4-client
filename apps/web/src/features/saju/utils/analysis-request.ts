import type { SajuAnalysisRequest, Topic } from '@moun/api';

import type { FlowDraft } from '@/shared/stores/flow-draft';

import { concernFromTopic } from './topic';

type FlowProfile = NonNullable<FlowDraft['profile']>;

/** 흐름 초안의 프로필과 고민 분야로 사주 분석 요청 본문을 만든다. */
export function toAnalysisRequest(
  requestKey: string,
  profile: FlowProfile,
  topic: Topic,
): SajuAnalysisRequest {
  return {
    requestKey,
    name: profile.name,
    gender: profile.gender,
    birthDate: profile.birth.date,
    calendarType: profile.birth.calendar,
    // 온보딩에서 윤달 여부를 받지 않으므로 평달로 보낸다.
    leapMonth: false,
    birthTime: profile.birth.time,
    concernCategory: concernFromTopic(topic),
  };
}
