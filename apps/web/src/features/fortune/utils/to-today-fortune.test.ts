import { ApiError, type DailyFortuneResponse } from '@moun/api/server';
import { describe, expect, it } from 'vitest';

import { toTodayFortune } from '@/features/fortune/utils/to-today-fortune';

const timeScores = { 새벽: 35, 아침: 60, 오전: 82, 낮: 70, 저녁: 45, 밤: 30 };
const hourlyScores = Array.from({ length: 12 }, (_, i) => ({ hour: i * 2, score: 50 + i }));

const response: DailyFortuneResponse = {
  fortuneDate: '2026-11-26',
  dayPillar: '갑자일(甲子日)',
  timeScores,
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
  it('hourlyScores가 없으면 6구간 timeScores를 쓴다', () => {
    expect(toTodayFortune(response)).toEqual({
      date: '2026-11-26',
      dayPillar: '갑자일(甲子日)',
      title: '준비한 만큼 돌아오는 날',
      chart: { kind: 'segments', rhythm: [35, 60, 82, 70, 45, 30] },
      message: { title: '망설이던 지원서 오늘 내기', body: '본문' },
      stats: { good: '지원서 제출하기', caution: '마감 시간 헷갈리기', lucky: '연두색 · 손목시계' },
    });
  });

  it('hourlyScores가 있으면 24시간 차트를 쓴다', () => {
    expect(toTodayFortune({ ...response, hourlyScores }).chart).toEqual({
      kind: 'hourly',
      rhythm: hourlyScores,
    });
  });

  it('hourlyScores가 12점이 아니면 6구간으로 돌아간다', () => {
    expect(toTodayFortune({ ...response, hourlyScores: hourlyScores.slice(1) }).chart).toEqual({
      kind: 'segments',
      rhythm: [35, 60, 82, 70, 45, 30],
    });
  });

  it('데이터가 없으면 404 오류를 던진다', () => {
    expect(() => toTodayFortune(null)).toThrow(ApiError);
  });

  it('시간대 점수가 빠지면 오류를 던진다', () => {
    const { 밤: _night, ...rest } = timeScores;
    expect(() => toTodayFortune({ ...response, timeScores: rest })).toThrow(ApiError);
    expect(() => toTodayFortune({ ...response, timeScores: {} })).toThrow(ApiError);
  });
});
