import { ApiError, type DailyFortuneResponse } from '@moun/api/server';

import { TIME_SEGMENTS } from '@/features/fortune/constants';
import type { TodayFortune } from '@/features/fortune/types';

/** 서버 운세 응답을 화면에서 쓰는 형태로 바꾼다 */
export function toTodayFortune(response: DailyFortuneResponse | null | undefined): TodayFortune {
  if (!response) throw new ApiError(404, 'FORTUNE_NOT_FOUND', '오늘의 운세를 찾을 수 없어요.');

  return {
    date: response.fortuneDate,
    dayPillar: response.dayPillar,
    title: response.headline,
    rhythm: rhythmFromTimeScores(response.timeScores),
    message: { title: response.adviceTitle, body: response.adviceBody },
    stats: {
      good: response.goodPoint,
      caution: response.cautionPoint,
      lucky: `${response.luckyColor} · ${response.luckyItem}`,
    },
  };
}

/** 라이브 `timeScores` 6구간을 차트 라벨 순서대로 읽는다 */
function rhythmFromTimeScores(timeScores: DailyFortuneResponse['timeScores'] | undefined) {
  if (!timeScores) throw invalidFortune();

  return TIME_SEGMENTS.map(({ label }) => {
    const score = timeScores[label];
    if (typeof score !== 'number' || Number.isNaN(score)) throw invalidFortune();
    return score;
  });
}

function invalidFortune() {
  return new ApiError(200, 'INVALID_RESPONSE', '운세 정보를 읽지 못했어요.');
}
