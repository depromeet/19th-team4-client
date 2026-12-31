import type { Transition } from 'motion/react';

import { EASE_OUT } from '@/shared/utils/motion';

/**
 * 고민 분야 화면(02-2)의 움직임 (Figma 개발 전달 · 카테고리 선택 모션).
 * 고른 뒤의 시간은 글자를 누른 순간부터 센다.
 */

/** 고른 글자가 가운데로 모이는 시간 */
export const GATHER_MS = 750;
/** 가운데에 머물다 다음 화면으로 바뀌는 때 */
export const FLIGHT_ADVANCE_MS = 1_150;
/** 다음 화면으로 바뀐 뒤 실제 제목으로 바꾸기까지 (2초) */
export const LANDING_MS = 850;
/** 동작 줄이기에서 다음 화면으로 넘어가는 때 */
export const REDUCED_ADVANCE_MS = 200;

/** 튕기지 않는 스프링. 감쇠비와 고유 진동수로 적은 값을 stiffness·damping 으로 옮긴다 (질량 1) */
function spring(dampingRatio: number, frequency: number): Transition {
  return {
    type: 'spring',
    stiffness: frequency ** 2,
    damping: 2 * dampingRatio * frequency,
    mass: 1,
  };
}

export const GATHER_SPRING = spring(0.92, 9);
export const LANDING_SPRING = spring(0.92, 12.5);

/** 화면에 들어올 때. 제목(0)은 0.3초, 분야(1부터)는 0.6초 뒤부터 0.07초 간격으로 떠오른다 */
export function categoryEnter(order: number) {
  return {
    initial: { opacity: 0, y: 32, filter: 'blur(12px)' },
    animate: {
      opacity: 1,
      y: 0,
      filter: 'blur(0px)',
      transition: {
        duration: 0.9,
        ease: EASE_OUT,
        delay: order === 0 ? 0.3 : 0.6 + (order - 1) * 0.07,
      },
    },
  };
}

/** 고르지 않은 글자가 고른 글자에서 멀어지며 사라진다 */
export const CATEGORY_LEAVE = {
  up: { opacity: 0, y: -36, transition: { duration: 0.4, ease: EASE_OUT } },
  down: { opacity: 0, y: 36, transition: { duration: 0.4, ease: EASE_OUT } },
};

/** 다음 화면 제목에서 날아온 글자를 뺀 나머지 문장 (1.42초에 나타난다) */
export const TITLE_REST = {
  initial: { opacity: 0, x: 10 },
  animate: { opacity: 1, x: 0 },
  transition: { duration: 0.34, ease: EASE_OUT, delay: 0.27 },
};

/** 제목 첫머리에 그대로 남는 글자. '연애·인연'은 '연애 상황을'로 이어지므로 '연애'만 남는다 */
export function getTitleLead(label: string, title: string) {
  return title.startsWith(label) ? label : label.split('·')[0]!;
}
