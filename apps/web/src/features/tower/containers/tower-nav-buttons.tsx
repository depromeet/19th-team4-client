'use client';

import type { Route } from 'next';

import { BackButton } from '@/shared/components/back-button';

import {
  demoReadingQuery,
  type TowerSearchParams,
  useSajuRequestKey,
  wishHref,
} from '../hooks/use-saju-request-key';

type TowerBackButtonProps = {
  searchParams: TowerSearchParams;
  /** 돌아갈 화면이 없을 때 갈 곳: 이 분석의 소원 선택(wish) 또는 사주 결과(result) */
  fallback?: 'wish' | 'result';
};

/** 소원 흐름의 뒤로 가기 */
export function TowerBackButton({ searchParams, fallback = 'wish' }: TowerBackButtonProps) {
  const requestKey = useSajuRequestKey(searchParams);
  return (
    <BackButton
      fallback={
        fallback === 'result' && requestKey
          ? demoReadingQuery(requestKey)
            ? (`/saju/${encodeURIComponent(requestKey)}` as Route)
            : ('/saju/result' as Route)
          : wishHref(requestKey)
      }
    />
  );
}
