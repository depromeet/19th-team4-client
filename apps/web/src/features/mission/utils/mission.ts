import type { Mission, TimeOfDay } from '@moun/api';

import { ELEMENT_HANJA } from '@/shared/utils/element';

export const MEMO_MAX_LENGTH = 50;

export const missionPath = (missionId: string) =>
  `/missions/${encodeURIComponent(missionId)}` as const;

const TIME_LABEL: Record<TimeOfDay, string> = {
  MORNING: '오전 추천',
  AFTERNOON: '오후 추천',
  EVENING: '저녁 추천',
  ANYTIME: '언제든',
};

/** 미션 머리말. 예) 木 채우기 · 1분 · 오전 추천 */
export function missionCaption(
  mission: Pick<Mission, 'element' | 'durationMinutes' | 'recommendedTime'>,
) {
  return [
    `${ELEMENT_HANJA[mission.element]} 채우기`,
    `${mission.durationMinutes}분`,
    TIME_LABEL[mission.recommendedTime],
  ].join(' · ');
}

export function rerollNotice(rerollsRemaining: number) {
  return rerollsRemaining > 0
    ? `오늘 다시 뽑기 ${rerollsRemaining}회 남았어요`
    : '오늘 다시 뽑기를 모두 사용했어요';
}
