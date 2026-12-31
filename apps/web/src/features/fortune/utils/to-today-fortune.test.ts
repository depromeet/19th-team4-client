import { ApiError, type DailyFortuneResponse } from '@moun/api/server';
import { describe, expect, it } from 'vitest';

import { toTodayFortune } from '@/features/fortune/utils/to-today-fortune';

const timeScores = { 밤: 30, 아침: 60, 오전: 82, 낮: 70, 저녁: 45, 새벽: 35 };

const response: DailyFortuneResponse = {
  fortuneDate: '2026-11-26',
  dayPillar: '갑자일(甲子日)',
  resultFormat: 'ENGINE_V2',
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
  it('응답의 키 순서와 무관하게 구간명을 서울 기준 시작과 끝 시각으로 바꾼다', () => {
    expect(toTodayFortune(response)).toEqual({
      date: '2026-11-26',
      dayPillar: '갑자일(甲子日)',
      title: '준비한 만큼 돌아오는 날',
      rhythm: [
        { start: 0, end: 360, score: 35 },
        { start: 360, end: 540, score: 60 },
        { start: 540, end: 720, score: 82 },
        { start: 720, end: 1020, score: 70 },
        { start: 1020, end: 1260, score: 45 },
        { start: 1260, end: 1440, score: 30 },
      ],
      message: { title: '망설이던 지원서 오늘 내기', body: '본문' },
      stats: { good: '지원서 제출하기', caution: '마감 시간 헷갈리기', lucky: '연두색 · 손목시계' },
    });
  });

  it('headline이 없으면 조언 제목을 쓴다', () => {
    expect(toTodayFortune({ ...response, headline: null }).title).toBe('망설이던 지원서 오늘 내기');
  });

  it('행운 문구는 있는 값만 이어 붙인다', () => {
    expect(toTodayFortune({ ...response, luckyColor: null }).stats.lucky).toBe('손목시계');
    expect(toTodayFortune({ ...response, luckyColor: null, luckyItem: null }).stats.lucky).toBe('');
  });

  it('일부 구간 점수가 없으면 차트를 숨긴다', () => {
    // 명세의 타입은 number 지만 ENGINE_V2 는 정하지 못한 구간에 null 을 보낸다.
    const 밤 = null as unknown as number;
    expect(toTodayFortune({ ...response, timeScores: { ...timeScores, 밤 } }).rhythm).toBeNull();
  });

  it('데이터가 없으면 404 오류를 던진다', () => {
    expect(() => toTodayFortune(null)).toThrow(ApiError);
  });

  it('시간대 점수가 모두 빠지면 오류를 던진다', () => {
    expect(() => toTodayFortune({ ...response, timeScores: {} })).toThrow(ApiError);
  });
});
