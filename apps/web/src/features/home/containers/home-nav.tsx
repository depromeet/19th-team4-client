'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';

import { isApiMockingEnabled } from '@/shared/apis/mocking';
import { updateFlowDraft } from '@/shared/stores/flow-draft';

const NAV_ITEMS = [
  { href: '/', label: '시작 화면' },
  { href: '/onboarding', label: '온보딩' },
  { href: '/saju/reading-1', label: '사주 결과 (예시)' },
  { href: '/missions/1', label: '개운 미션 (예시)' },
  { href: '/fortune/today', label: '오늘의 운세 상세' },
  { href: '/my', label: '마이페이지' },
  { href: '/home', label: '돌 화면' },
  { href: '/components-mock', label: '공통 컴포넌트 Mock' },
] as const;

const LINK_CLASS =
  'flex h-14 items-center justify-center rounded-full border border-line-strong bg-background-card text-title-sm font-medium text-label-strong backdrop-blur transition-colors hover:bg-background-card-strong';

/** 개발 중 화면을 빠르게 확인하는 메뉴 */
export function HomeNav() {
  const router = useRouter();

  // 온보딩(01–05) 없이 사주 분석을 확인할 수 있도록 예시 프로필을 넣고 시작한다.
  const startSampleAnalysis = () => {
    updateFlowDraft({
      concernCategory: undefined,
      submitted: undefined,
      requestKey: undefined,
      wish: undefined,
      profile: {
        name: '하늘',
        gender: 'FEMALE',
        birthDate: '2001-01-18',
        birthTime: '21:05',
        calendarType: 'SOLAR',
      },
    });
    router.push('/saju/analyzing?topic=career');
  };

  return (
    <nav className="flex w-full flex-col gap-3">
      <button type="button" onClick={startSampleAnalysis} className={LINK_CLASS}>
        사주 분석 시작 (예시 프로필)
      </button>
      {NAV_ITEMS.filter(({ href }) => isApiMockingEnabled || href !== '/saju/reading-1').map(
        ({ href, label }) => (
          <Link key={href} href={href} className={LINK_CLASS}>
            {label}
          </Link>
        ),
      )}
    </nav>
  );
}
