'use client';

import Link from 'next/link';

import { type TowerSearchParams, useSajuRequestKey, wishHref } from '../hooks/use-saju-request-key';

/**
 * 08 돌탑 소개의 조작: 화면 어디를 눌러도 소원 선택으로 간다. (Figma 08 에는 상단 바가 없다)
 * 원석이 다시 움직이지 않게 본문은 정적 셸(TowerIntro)에 두고 이 링크를 위에 덮는다. (부모는 relative)
 */
export function IntroAdvance({ searchParams }: { searchParams: TowerSearchParams }) {
  const requestKey = useSajuRequestKey(searchParams);
  return (
    <Link href={wishHref(requestKey)} replace className="absolute inset-0 z-1">
      <span className="sr-only">소원 고르러 가기</span>
    </Link>
  );
}
