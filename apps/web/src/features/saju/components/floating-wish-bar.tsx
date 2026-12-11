'use client';

import * as m from 'motion/react-m';
import Link from 'next/link';

import { StickyResultBar } from '@/shared/components/ui/sticky-result-bar';
import { WISH_TRANSITION } from '@/shared/components/wish-transition';
import { EASE_OUT } from '@/shared/utils/motion';

type FloatingWishBarProps = {
  name?: string;
  href: '/towers/new' | `/towers/new?reading=${string}`;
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
      <div className="mx-6">
        <StickyResultBar
          label={`${name ? `${name}님의 돌탑` : '나의 돌탑'} · 0층`}
          action={
            <Link
              href={href}
              transitionTypes={[WISH_TRANSITION]}
              className="flex h-10 shrink-0 cursor-pointer items-center rounded-full bg-primary-normal px-4 text-body-md-strong text-label-inverse focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-line-focus active:bg-primary-pressed disabled:cursor-not-allowed aria-disabled:cursor-not-allowed motion-safe:transition-colors"
            >
              소원 빌러 가기
            </Link>
          }
        />
      </div>
    </m.div>
  );
}
