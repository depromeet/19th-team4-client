'use client';

import type { Route } from 'next';

import { BackButton } from '@/shared/components/back-button';

import { type TowerSearchParams, useReadingId, wishHref } from '../hooks/use-reading-id';

type TowerBackButtonProps = {
  searchParams: TowerSearchParams;
  /** 돌아갈 화면이 없을 때 갈 곳: 이 분석의 소원 선택(wish) 또는 사주 결과(result) */
  fallback?: 'wish' | 'result';
};

/** 소원 흐름의 뒤로 가기 */
export function TowerBackButton({ searchParams, fallback = 'wish' }: TowerBackButtonProps) {
  const readingId = useReadingId(searchParams);
  return (
    <BackButton
      fallback={
        fallback === 'result' && readingId
          ? (`/saju/${encodeURIComponent(readingId)}` as Route)
          : wishHref(readingId)
      }
    />
  );
}
