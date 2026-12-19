'use client';

import { useGetTodayFortuneSuspense } from '@moun/api/server';

import { useOnlineStatus } from '@/shared/hooks/use-online-status';
import { TodayFortuneDetail } from '@/features/fortune/containers/today-fortune-detail';
import { TodayFortuneError } from '@/features/fortune/containers/today-fortune-error';
import { seoulNow } from '@/features/fortune/utils/seoul-now';
import { toTodayFortune } from '@/features/fortune/utils/to-today-fortune';

/** 오늘의 운세 조회 API 를 연결해 상세 화면을 그린다 */
export function TodayFortuneContainer() {
  const isOnline = useOnlineStatus();
  const { data, refetch } = useGetTodayFortuneSuspense();
  // 오프라인(32 C)일 때 가진 운세가 오늘 것이 아니면 B 실패 화면을 보여준다 (Figma 354:2368)
  if (!isOnline && data.data?.fortuneDate !== seoulNow().date) {
    return <TodayFortuneError reset={() => void refetch()} />;
  }
  return <TodayFortuneDetail fortune={toTodayFortune(data.data)} />;
}
