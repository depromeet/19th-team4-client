'use client';

import * as m from 'motion/react-m';
import Link from 'next/link';

import { Gem } from '@/shared/components/ui/gem';
import { WISH_TRANSITION } from '@/shared/components/wish-transition';
import { EASE_OUT } from '@/shared/utils/motion';

type FloatingWishBarProps = {
  name: string;
  href: `/towers/new?reading=${string}`;
  /** 첫 화면을 지나면 나타난다. */
  visible: boolean;
};

/** 결과를 읽는 동안 화면 아래에 떠 있는 바 (Figma `Sticky Result Bar`: Default) */
export function FloatingWishBar({ name, href, visible }: FloatingWishBarProps) {
  return (
    <m.div
      data-testid="floating-wish-bar"
      inert={!visible}
      initial={false}
      animate={visible ? { opacity: 1, y: 0 } : { opacity: 0, y: 24 }}
      transition={{ duration: 0.36, ease: EASE_OUT }}
      className="fixed inset-x-0 bottom-0 z-20 mx-auto max-w-120 pb-[calc(env(safe-area-inset-bottom)+1rem)]"
    >
      <div className="mx-6 flex h-14 items-center justify-between rounded-full border border-line-strong bg-surface-sticky pr-2 pl-5 backdrop-blur-[8.6px]">
        <div className="flex min-w-0 items-center gap-2.5 text-body-md-strong">
          <Gem width={16} className="drop-shadow-[0_0_4.6px_rgba(128,204,242,0.45)]" />
          <span className="truncate">{name}님의 돌탑 · 0층</span>
        </div>
        <Link
          href={href}
          transitionTypes={[WISH_TRANSITION]}
          className="flex h-10 shrink-0 items-center rounded-full bg-primary-normal px-4 text-body-md-strong text-label-inverse transition-colors active:bg-primary-pressed"
        >
          소원 빌러 가기
        </Link>
      </div>
    </m.div>
  );
}
