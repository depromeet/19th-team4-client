import { ApiError, type DailyFortuneResponse } from '@moun/api/server';

import type { TodayFortune } from '@/features/fortune/types';

/** 서버 운세 응답을 화면에서 쓰는 형태로 바꾼다 */
export function toTodayFortune(response: DailyFortuneResponse | null | undefined): TodayFortune {
  if (!response) throw new ApiError(404, 'FORTUNE_NOT_FOUND', '오늘의 운세를 찾을 수 없어요.');

  const rhythm = response.hourlyScores;
  if (rhythm.length !== 12 || rhythm.some(({ hour }, i) => hour !== i * 2)) {
    throw new ApiError(200, 'INVALID_RESPONSE', '운세 정보를 읽지 못했어요.');
  }

  return {
    date: response.fortuneDate,
    dayPillar: response.dayPillar,
    title: response.headline,
    rhythm,
    message: { title: response.adviceTitle, body: response.adviceBody },
    stats: {
      good: response.goodPoint,
      caution: response.cautionPoint,
      lucky: `${response.luckyColor} · ${response.luckyItem}`,
    },
  };
}
