import { ApiError, type DailyMissionResponse } from '@moun/api/server';

import { ELEMENT_HANJA } from '@/shared/utils/element';

export const RECORD_MAX_LENGTH = 50;

export const missionPath = (missionId: string) =>
  `/missions/${encodeURIComponent(missionId)}` as const;

export function requireMission(mission: DailyMissionResponse | null | undefined, id: string) {
  if (mission && String(mission.id) === id) return mission;
  throw new ApiError(404, 'MISSION_NOT_FOUND', '미션을 찾을 수 없어요.');
}

export function missionCaption({
  element,
  durationMinutes,
  recommendedTime,
}: Pick<DailyMissionResponse, 'element' | 'durationMinutes' | 'recommendedTime'>) {
  return [
    `${ELEMENT_HANJA[element]} 채우기`,
    durationMinutes != null && `${durationMinutes}분`,
    recommendedTime,
  ]
    .filter(Boolean)
    .join(' · ');
}

export function redrawNotice(remainingRedraws: number) {
  return remainingRedraws > 0
    ? `오늘 다시 뽑기 ${remainingRedraws}회 남았어요`
    : '오늘 다시 뽑기를 모두 사용했어요';
}
