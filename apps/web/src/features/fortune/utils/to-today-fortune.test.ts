import { ApiError, type DailyFortuneResponse } from '@moun/api/server';
import { describe, expect, it } from 'vitest';

import { toTodayFortune } from '@/features/fortune/utils/to-today-fortune';

const response: DailyFortuneResponse = {
  fortuneDate: '2026-11-26',
  dayPillar: '갑자일(甲子日)',
  timeScores: { a: 15, b: 50, c: 95, d: 75, e: 35, f: 12 },
  hourlyScores: Array.from({ length: 12 }, (_, i) => ({ hour: i * 2, score: 50 })),
  headline: '준비한 만큼 돌아오는 날',
  adviceTitle: '망설이던 지원서 오늘 내기',
  adviceBody: '본문',
  goodPoint: '지원서 제출하기',
  cautionPoint: '마감 시간 헷갈리기',
  luckyItem: '손목시계',
  luckyColor: '연두색',
  luckyDirection: '동쪽',
};

describe('toTodayFortune', () => {
  it('서버 응답을 화면 모델로 바꾼다', () => {
    expect(toTodayFortune(response)).toEqual({
      date: '2026-11-26',
      dayPillar: '갑자일(甲子日)',
      title: '준비한 만큼 돌아오는 날',
      rhythm: [15, 50, 95, 75, 35, 12],
      message: { title: '망설이던 지원서 오늘 내기', body: '본문' },
      stats: { good: '지원서 제출하기', caution: '마감 시간 헷갈리기', lucky: '연두색 · 손목시계' },
    });
  });

  it('데이터가 없으면 404 오류를 던진다', () => {
    expect(() => toTodayFortune(null)).toThrow(ApiError);
  });

  it('시간대 점수 개수가 맞지 않으면 오류를 던진다', () => {
    expect(() => toTodayFortune({ ...response, timeScores: { a: 1 } })).toThrow(ApiError);
  });
});
