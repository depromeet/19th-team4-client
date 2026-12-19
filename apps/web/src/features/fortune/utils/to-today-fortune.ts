import { ApiError, type DailyFortuneResponse } from '@moun/api/server';

import type { TodayFortune } from '@/features/fortune/types';

/** 2시간 구간 시작 시각이 속한 라이브 `timeScores` 키 */
const TIME_SCORE_KEY_BY_HOUR = {
  0: '새벽',
  2: '새벽',
  4: '새벽',
  6: '아침',
  8: '아침',
  10: '오전',
  12: '낮',
  14: '낮',
  16: '낮',
  18: '저녁',
  20: '저녁',
  22: '밤',
} as const;

const RHYTHM_HOURS = [0, 2, 4, 6, 8, 10, 12, 14, 16, 18, 20, 22] as const;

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

/** 6개 시간대 점수를 오늘 0시부터 2시간 단위 12칸으로 펼친다 */
function rhythmFromTimeScores(timeScores: DailyFortuneResponse['timeScores'] | undefined) {
  if (!timeScores) throw invalidFortune();

  return RHYTHM_HOURS.map((hour) => {
    const score = timeScores[TIME_SCORE_KEY_BY_HOUR[hour]];
    if (typeof score !== 'number' || Number.isNaN(score)) throw invalidFortune();
    return { hour, score };
  });
}

function invalidFortune() {
  return new ApiError(200, 'INVALID_RESPONSE', '운세 정보를 읽지 못했어요.');
}
