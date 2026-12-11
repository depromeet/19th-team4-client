'use client';

import * as m from 'motion/react-m';
import Link from 'next/link';
import { useEffect, useState } from 'react';

import { Gem } from '@/shared/components/ui/gem';
import { WISH_TRANSITION } from '@/shared/components/wish-transition';
import { EASE_OUT } from '@/shared/utils/motion';

/** 마지막 안내에 닿은 뒤 돌탑 소개로 넘어가기까지 */
export const WISH_COUNTDOWN_MS = 3000;

type FloatingWishBarProps = {
  name: string;
  href: `/towers/new?reading=${string}`;
  /** 첫 화면을 지나면 나타난다. */
  visible: boolean;
  /** 마지막 안내에 닿아 넘어가기를 기다리는 중 (Countdown 상태) */
  counting: boolean;
};

/** 결과를 읽는 동안 화면 아래에 떠 있는 바 (Figma `Sticky Result Bar`: Default, Countdown) */
export function FloatingWishBar({ name, href, visible, counting }: FloatingWishBarProps) {
  return (
    <m.div
      data-testid="floating-wish-bar"
      inert={!visible}
      initial={false}
      animate={visible ? { opacity: 1, y: 0 } : { opacity: 0, y: 24 }}
      transition={{ duration: 0.36, ease: EASE_OUT }}
      className="fixed inset-x-0 bottom-0 z-20 mx-auto max-w-120 pb-[calc(env(safe-area-inset-bottom)+1rem)]"
    >
      {counting ? (
        <WishCountdown />
      ) : (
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
      )}
    </m.div>
  );
}

/** 남은 시간을 진행 막대와 초로 보여준다. (넘어가는 일은 부모가 한다) */
function WishCountdown() {
  const [seconds, setSeconds] = useState(WISH_COUNTDOWN_MS / 1000);
  useEffect(() => {
    const id = setInterval(() => setSeconds((s) => Math.max(1, s - 1)), 1000);
    return () => clearInterval(id);
  }, []);

  return (
    <div className="flex flex-col items-center gap-4">
      <div className="h-1 w-full bg-common-white/10">
        <m.div
          initial={{ width: '0%' }}
          animate={{ width: '100%' }}
          transition={{ duration: WISH_COUNTDOWN_MS / 1000, ease: 'linear' }}
          className="h-full bg-linear-to-r from-cyan-300 via-cyan-400 to-peach-400"
        />
      </div>
      <p role="status" className="text-body-md-strong">
        {seconds}초 뒤에 소원을 빌러가요
      </p>
    </div>
  );
}
