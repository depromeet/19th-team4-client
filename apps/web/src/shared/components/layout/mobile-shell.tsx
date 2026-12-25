import type { ReactNode } from 'react';

import { cn } from '@/shared/utils/cn';

import styles from './mobile-shell.module.css';

type BloomVariant = 'cobalt' | 'peach' | 'calm';

type MobileShellProps = {
  children: ReactNode;
  /** 배경 블룸 종류 (A 코발트 블룸 / B 피치 블룸 / C 잔잔) */
  bloom?: BloomVariant;
};

/**
 * 웹뷰용 반응형 화면 셸 (디자인 기준 402×874).
 * - 모바일: 화면 전체 폭/높이를 쓰고, 노치·홈 인디케이터 safe-area 만큼 안쪽 여백을 둔다.
 * - 좌우 여백은 Figma 기준 24px (하단 CTA 버튼 x=24/폭 354, 헤더 x=24, 본문 폭 354). safe-area 가 더 크면 그 값을 쓴다.
 * - 태블릿/데스크톱: 최대 480px 폭으로 가운데 정렬한다.
 * - 넓은 화면에서는 본문 양옆까지 블룸이 이어진다.
 */
export function MobileShell({ children, bloom = 'peach' }: MobileShellProps) {
  return (
    <div className="flex min-h-dvh justify-center overflow-x-clip">
      <div className="relative isolate flex min-h-dvh w-full max-w-120 flex-col pt-[env(safe-area-inset-top)] pr-[max(1.5rem,env(safe-area-inset-right))] pb-[env(safe-area-inset-bottom)] pl-[max(1.5rem,env(safe-area-inset-left))] max-[481px]:overflow-clip">
        <ShellBloom variant={bloom} />
        {children}
      </div>
    </div>
  );
}

/**
 * 셸 배경 블룸. 화면마다 다른 블룸이 필요하면 페이지에서 한 번 더 그린다.
 * (나중에 그린 쪽이 위에 깔려 기본 블룸을 덮는다.)
 */
export function ShellBloom({
  variant,
}: {
  variant: BloomVariant | 'peach-dark' | 'calm-dark' | 'none';
}) {
  return (
    <div aria-hidden data-shell-bloom={variant} className={cn(styles.background, styles.bloom)}>
      {variant !== 'none' && <div className={styles.artwork} />}
    </div>
  );
}
