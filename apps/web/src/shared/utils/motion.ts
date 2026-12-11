import type { MotionProps } from 'motion/react';

/** 빠르게 출발해 부드럽게 멈추는 곡선 */
export const EASE_OUT = [0.22, 0.8, 0.2, 1] as const;

/**
 * 아래에서 떠오르며 나타나기. order(0부터)마다 step 초씩 늦게 시작한다.
 * 값만 돌려주므로 서버 컴포넌트의 `m.*` 에도 넘길 수 있다.
 */
export function riseIn(order = 0, { delay = 0, step = 0.06, distance = 16, duration = 0.48 } = {}) {
  return {
    initial: { opacity: 0, y: distance },
    animate: { opacity: 1, y: 0 },
    transition: { duration, ease: EASE_OUT, delay: delay + order * step },
  } satisfies MotionProps;
}
