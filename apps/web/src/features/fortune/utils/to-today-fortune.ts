import { ApiError, type DailyFortuneResponse } from '@moun/api/server';

import { TIME_SEGMENTS } from '@/features/fortune/constants';
import type { TodayFortune } from '@/features/fortune/types';

/** 서버 운세 응답을 화면에서 쓰는 형태로 바꾼다 */
export function toTodayFortune(response: DailyFortuneResponse | null | undefined): TodayFortune {
  if (!response) throw new ApiError(404, 'FORTUNE_NOT_FOUND', '오늘의 운세를 찾을 수 없어요.');

  return {
    date: response.fortuneDate,
    dayPillar: response.dayPillar,
    title: response.headline?.trim() || response.adviceTitle,
    rhythm: rhythmFromTimeScores(response.timeScores),
    message: { title: response.adviceTitle, body: response.adviceBody },
    stats: {
      good: response.goodPoint,
      caution: response.cautionPoint,
      lucky: luckyLabel(response.luckyColor, response.luckyItem),
    },
  };
}

/** 서버의 구간명을 서울 기준 시간대로 바꾼다 */
function rhythmFromTimeScores(timeScores: DailyFortuneResponse['timeScores'] | undefined) {
  if (!timeScores) throw invalidFortune();

  const rhythm = TIME_SEGMENTS.map(({ label, start, end }) => {
    const score = timeScores[label];
    return typeof score === 'number' && Number.isFinite(score) ? { start, end, score } : null;
  });
  if (rhythm.every((segment) => segment !== null)) return rhythm;
  if (rhythm.every((segment) => segment === null)) throw invalidFortune();
  return null;
}

function luckyLabel(color?: string | null, item?: string | null) {
  return [color, item].filter((value) => value?.trim()).join(' · ');
}

function invalidFortune() {
  return new ApiError(200, 'INVALID_RESPONSE', '운세 정보를 읽지 못했어요.');
}
