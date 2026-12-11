import type { TodayFortune } from '@/features/fortune/types';

/**
 * 운세 API 연결 지점.
 * 아직 서버 API 가 없어 Figma 시안 값을 그대로 돌려준다.
 */

// TODO: 오늘의 운세 조회 API 연동 (갱신 기준: 오전 9시)
export async function getTodayFortune(): Promise<TodayFortune> {
  return {
    date: '2026-11-26',
    dayPillar: '갑자일(甲子日)',
    title: '준비한 만큼 돌아오는 날',
    rhythm: [15, 50, 95, 75, 35, 12],
    message: {
      title: '망설이던 지원서 오늘 내기',
      body: '오늘은 甲木(큰 나무)의 날. 하늘님에게 부족한 나무 기운이 들어와 막혀 있던 일이 풀리기 좋아요. 지원서는 낮 시간에 보내보세요.',
    },
    stats: {
      good: '미뤄둔 지원서 제출하기',
      caution: '마감 시간 헷갈리기',
      lucky: '연두색 · 손목시계',
    },
  };
}
