import type { ReactNode } from 'react';

type BloomVariant = 'cobalt' | 'peach' | 'calm';

type MobileShellProps = {
  children: ReactNode;
  /** 배경 블룸 종류 (A 코발트 블룸 / B 피치 블룸 / C 잔잔) */
  bloom?: BloomVariant;
};

const BLOOM_SRC: Record<BloomVariant, string> = {
  cobalt: '/images/bloom/cobalt.svg',
  peach: '/images/bloom/peach.svg',
  calm: '/images/bloom/calm.svg',
};

/**
 * 웹뷰용 반응형 화면 셸 (디자인 기준 402×874).
 * - 모바일: 화면 전체 폭/높이를 쓰고, 노치·홈 인디케이터 safe-area 만큼 안쪽 여백을 둔다.
 * - 좌우 여백은 Figma 기준 24px (하단 CTA 버튼 x=24/폭 354, 헤더 x=24, 본문 폭 354). safe-area 가 더 크면 그 값을 쓴다.
 * - 태블릿/데스크톱: 최대 480px 폭으로 가운데 정렬한다.
 * - 배경은 검정 위에 블룸 그라데이션이며, 화면 비율이 달라도 꽉 차게 채운다.
 * - overflow-clip 은 스크롤 컨테이너를 만들지 않아, 자식의 sticky(하단 CTA 고정)가 문서 스크롤 기준으로 동작한다.
 */
export function MobileShell({ children, bloom = 'peach' }: MobileShellProps) {
  return (
    <div className="flex min-h-dvh justify-center bg-background">
      <div className="relative isolate flex min-h-dvh w-full max-w-120 flex-col overflow-clip bg-background pt-[env(safe-area-inset-top)] pr-[max(1.5rem,env(safe-area-inset-right))] pb-[env(safe-area-inset-bottom)] pl-[max(1.5rem,env(safe-area-inset-left))] text-foreground">
        {/* eslint-disable-next-line @next/next/no-img-element -- 정적 SVG 배경 */}
        <img
          src={BLOOM_SRC[bloom]}
          alt=""
          aria-hidden
          className="pointer-events-none absolute inset-0 -z-10 h-full w-full object-cover select-none"
        />
        {children}
      </div>
    </div>
  );
}
