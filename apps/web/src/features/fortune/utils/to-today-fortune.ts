import { ApiError, type DailyFortuneResponse, type HourlyScore } from '@moun/api/server';

import { TIME_SEGMENTS } from '@/features/fortune/constants';
import type { HourlyRhythm, TodayFortune } from '@/features/fortune/types';

const HOURLY_SLOT_COUNT = 12;

/** 서버 운세 응답을 화면에서 쓰는 형태로 바꾼다 */
export function toTodayFortune(response: DailyFortuneResponse | null | undefined): TodayFortune {
  if (!response) throw new ApiError(404, 'FORTUNE_NOT_FOUND', '오늘의 운세를 찾을 수 없어요.');

  return {
    date: response.fortuneDate,
    dayPillar: response.dayPillar,
    title: response.headline,
    chart: chartFromResponse(response),
    message: { title: response.adviceTitle, body: response.adviceBody },
    stats: {
      good: response.goodPoint,
      caution: response.cautionPoint,
      lucky: `${response.luckyColor} · ${response.luckyItem}`,
    },
  };
}

/** 유효한 `hourlyScores`가 있으면 24시간 차트, 아니면 6구간 `timeScores`를 쓴다 */
function chartFromResponse(response: DailyFortuneResponse): TodayFortune['chart'] {
  const hourly = hourlyRhythm(response.hourlyScores);
  if (hourly) return { kind: 'hourly', rhythm: hourly };
  return { kind: 'segments', rhythm: rhythmFromTimeScores(response.timeScores) };
}

function hourlyRhythm(hourlyScores: HourlyScore[] | undefined): HourlyRhythm | undefined {
  if (!hourlyScores || hourlyScores.length !== HOURLY_SLOT_COUNT) return undefined;
  if (hourlyScores.some(({ hour, score }, i) => hour !== i * 2 || typeof score !== 'number')) {
    return undefined;
  }
  return hourlyScores;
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
