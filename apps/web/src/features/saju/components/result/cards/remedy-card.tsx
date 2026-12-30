'use client';

import { useEffect, useEffectEvent, useRef, useState } from 'react';

import type { ResultView } from '../../../utils/result-view';
import { CardLines, CardTitle } from '../result-text';

const ROLL_DELAY_MS = 700;
const ROLL_BASE_MS = 500;
const ROLL_STEP_MS = 190;
/** 글자가 멈추고 돌이 떨어지기 시작하는 때 (전체 시간 비율) */
const PICK_AT = 0.8;
const ROUNDS = 2;

type RemedyCardProps = {
  view: ResultView['remedy'];
  active: boolean;
  still: boolean;
  /** 개운법이 하나로 멈춘 순간 */
  onPick: () => void;
};

/** 11-13 개운법. 괄호 안에서 말이 굴러 올라가다가 첫 번째 개운법에 멈춘다. */
export function RemedyCard({ view, active, still, onPick }: RemedyCardProps) {
  const reelRef = useRef<HTMLSpanElement>(null);
  const windowRef = useRef<HTMLSpanElement>(null);
  const [rolling, setRolling] = useState(false);
  const pick = useEffectEvent(onPick);
  const { actions } = view;
  const steps = actions.length * ROUNDS;

  useEffect(() => {
    if (!active) return;
    if (still) return pick();
    const timers: ReturnType<typeof setTimeout>[] = [];
    let animations: Animation[] = [];
    timers.push(
      setTimeout(() => {
        const reel = reelRef.current!;
        const frame = windowRef.current!;
        const height = frame.offsetHeight;
        const duration = ROLL_BASE_MS + steps * ROLL_STEP_MS;
        // 구르는 동안에는 가장 긴 말에 맞추고, 멈추면서 고른 말의 너비로 좁힌다.
        const narrow = frame.offsetWidth;
        const wide = Math.max(narrow, reel.scrollWidth);
        setRolling(true);
        animations = [
          reel.animate(
            [
              {
                transform: `translateY(${steps * height}px)`,
                easing: 'cubic-bezier(0.3, 0.1, 0.25, 1)',
              },
              { transform: `translateY(${height * 0.16}px)`, offset: 0.8, easing: 'ease-in-out' },
              { transform: `translateY(${-height * 0.05}px)`, offset: 0.91, easing: 'ease-in-out' },
              { transform: 'none' },
            ],
            { duration },
          ),
          frame.animate(
            [
              { width: `${wide}px` },
              { width: `${wide}px`, offset: 0.55, easing: 'ease-in-out' },
              { width: `${narrow}px`, offset: 0.85 },
              { width: `${narrow}px` },
            ],
            { duration },
          ),
        ];
        timers.push(
          setTimeout(pick, duration * PICK_AT),
          setTimeout(() => setRolling(false), duration),
        );
      }, ROLL_DELAY_MS),
    );
    return () => {
      timers.forEach(clearTimeout);
      animations.forEach((animation) => animation.cancel());
      setRolling(false);
    };
  }, [active, steps, still]);

  return (
    <>
      <CardTitle eyebrow={view.eyebrow}>{view.title}</CardTitle>
      <p className="mt-(--block-gap) mb-[calc(var(--block-gap)+12px)] flex max-w-full items-center gap-1.5 text-display text-accent-strong">
        <span aria-hidden className="text-label-disabled">
          (
        </span>
        <span ref={windowRef} className="relative min-w-0 overflow-hidden">
          <span ref={reelRef} className="block">
            {actions[0]}
            {rolling && (
              <span
                aria-hidden
                className="absolute bottom-full left-0 flex flex-col-reverse whitespace-nowrap"
              >
                {Array.from({ length: steps }, (_, i) => (
                  <span key={i} className="block">
                    {actions[(steps * actions.length - (i + 1)) % actions.length]}
                  </span>
                ))}
              </span>
            )}
          </span>
        </span>
        <span aria-hidden className="text-label-disabled">
          )
        </span>
      </p>
      <CardLines lines={view.lines} />
    </>
  );
}
