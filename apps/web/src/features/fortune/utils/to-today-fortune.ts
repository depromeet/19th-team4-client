import { ApiError, type DailyFortuneResponse } from '@moun/api/server';

import { TIME_SEGMENTS } from '@/features/fortune/constants';
import type { TodayFortune } from '@/features/fortune/types';

/** 서버 운세 응답을 화면에서 쓰는 형태로 바꾼다 */
export function toTodayFortune(response: DailyFortuneResponse | null | undefined): TodayFortune {
  if (!response) throw new ApiError(404, 'FORTUNE_NOT_FOUND', '오늘의 운세를 찾을 수 없어요.');

  // timeScores 는 서버가 내려주는 구간 순서(새벽→밤)를 그대로 따른다
  const rhythm = Object.values(response.timeScores);
  if (rhythm.length !== TIME_SEGMENTS.length) {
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
