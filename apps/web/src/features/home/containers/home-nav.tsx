'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';

import { updateFlowDraft } from '@/shared/stores/flow-draft';

const NAV_ITEMS = [
  { href: '/terms', label: '약관 동의' },
  { href: '/saju/reading-1', label: '사주 결과 (예시)' },
  { href: '/missions/mission-1', label: '개운 미션 (예시)' },
  { href: '/fortune/today', label: '오늘의 운세 상세' },
  { href: '/my', label: '마이페이지' },
  { href: '/components-mock', label: '공통 컴포넌트 Mock' },
] as const;

const LINK_CLASS =
  'flex h-14 items-center justify-center rounded-full border border-line-strong bg-surface-card text-title-sm font-medium text-label-strong backdrop-blur transition-colors hover:bg-surface-card-strong';

/** 화면 확인용 임시 메뉴 (온보딩이 붙기 전까지) */
export function HomeNav() {
  const router = useRouter();

  // 온보딩(01–05) 없이 사주 분석을 확인할 수 있도록 예시 프로필을 넣고 시작한다.
  const startSampleAnalysis = () => {
    updateFlowDraft({
      profile: {
        name: '하늘',
        gender: 'FEMALE',
        birth: { date: '2001-01-18', time: '21:05', calendar: 'SOLAR' },
      },
    });
    router.push('/saju/analyzing?topic=career');
  };

  return (
    <nav className="flex w-full flex-col gap-3">
      <button type="button" onClick={startSampleAnalysis} className={LINK_CLASS}>
        사주 분석 시작 (예시 프로필)
      </button>
      {NAV_ITEMS.map(({ href, label }) => (
        <Link key={href} href={href} className={LINK_CLASS}>
          {label}
        </Link>
      ))}
    </nav>
  );
}
