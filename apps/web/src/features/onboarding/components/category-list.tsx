import * as m from 'motion/react-m';
import { useState, type PointerEvent } from 'react';

import { CONCERN_OPTIONS } from '@/features/onboarding/constants';
import type { ConcernCategory } from '@/features/onboarding/types';
import { CATEGORY_LEAVE, categoryEnter } from '@/features/onboarding/utils/category-motion';
import { cn } from '@/shared/utils/cn';

type CategoryListProps = {
  value: ConcernCategory | null;
  /** label 은 누른 순간의 글자 요소. 이 자리에서부터 글자가 날아간다 */
  onPick: (value: ConcernCategory, label: HTMLElement) => void;
  /** 방금 골라 날아가는 중인 분야. 나머지는 위아래로 흩어진다 */
  flying: ConcernCategory | null;
  /** 동작 줄이기면 떠오르지 않고 바로 보여준다 */
  reducedMotion: boolean;
};

/** 가운데에 큰 글자로 늘어놓은 고민 분야. 손이 닿으면 가장 가까운 글자만 커진다 */
export function CategoryList({ value, onPick, flying, reducedMotion }: CategoryListProps) {
  const [nearest, setNearest] = useState<number | null>(null);
  const flyingIndex = CONCERN_OPTIONS.findIndex((option) => option.value === flying);

  const trackPointer = ({ currentTarget, clientY }: PointerEvent<HTMLDivElement>) => {
    const { top, height } = currentTarget.getBoundingClientRect();
    const index = Math.floor(((clientY - top) / height) * CONCERN_OPTIONS.length);
    setNearest(Math.min(Math.max(index, 0), CONCERN_OPTIONS.length - 1));
  };
  const clearPointer = () => setNearest(null);

  return (
    <div
      role="group"
      aria-label="고민 분야"
      // 손가락으로 훑는 동안 화면이 밀리면 글자가 따라올 수 없다.
      className={cn('flex touch-none flex-col items-center', flying && 'pointer-events-none')}
      onPointerDown={trackPointer}
      onPointerMove={trackPointer}
      onPointerLeave={clearPointer}
      onPointerCancel={clearPointer}
    >
      {CONCERN_OPTIONS.map((option, index) => {
        const isNearest = index === nearest;
        const isFlying = index === flyingIndex;
        const enter = categoryEnter(index + 1);
        return (
          <m.button
            key={option.value}
            type="button"
            aria-pressed={option.value === value}
            onClick={({ currentTarget }) =>
              onPick(option.value, currentTarget.querySelector('span') ?? currentTarget)
            }
            className="h-13.5 cursor-pointer rounded-12 px-6 text-[1.375rem] leading-8.5 tracking-[-0.03em] text-label-strong focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-line-focus"
            initial={reducedMotion ? false : enter.initial}
            animate={
              flying === null
                ? enter.animate
                : isFlying
                  ? // 날아가는 글자(CategoryFlight)가 같은 자리에 겹쳐 그려진다.
                    { opacity: 0, transition: { duration: 0 } }
                  : CATEGORY_LEAVE[index < flyingIndex ? 'up' : 'down']
            }
          >
            <span
              className={cn(
                'inline-block motion-safe:transition-[opacity,scale] motion-safe:duration-200 motion-safe:ease-out',
                // 22px → 31px
                isNearest ? 'font-bold motion-safe:scale-[1.41]' : 'font-medium',
                nearest !== null && !isNearest && 'opacity-40',
              )}
            >
              {option.label}
            </span>
          </m.button>
        );
      })}
    </div>
  );
}
