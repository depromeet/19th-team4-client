'use client';

import { useGetTodayFortuneSuspense } from '@moun/api/server';

import { TodayFortuneDetail } from '@/features/fortune/containers/today-fortune-detail';
import { toTodayFortune } from '@/features/fortune/utils/to-today-fortune';

/** 오늘의 운세 조회 API 를 연결해 상세 화면을 그린다 */
export function TodayFortuneContainer() {
  const { data } = useGetTodayFortuneSuspense();
  return <TodayFortuneDetail fortune={toTodayFortune(data.data)} />;
}
