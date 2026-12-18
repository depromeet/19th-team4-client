import type { MotionProps } from 'motion/react';

// iOS 가이드의 response 0.45, dampingFraction 0.72를 질량 1 기준으로 환산한다.
const angularFrequency = (2 * Math.PI) / 0.45;
const delay = 0.18;
const collapsed = { scale: 0.58, y: 10, '--record-opacity': 0 };

export const stoneRecordMotion = {
  style: { transformOrigin: 'bottom center' },
  initial: collapsed,
  animate: {
    scale: 1,
    y: 0,
    '--record-opacity': 1,
    transition: {
      default: {
        type: 'spring',
        mass: 1,
        stiffness: angularFrequency ** 2,
        damping: 2 * 0.72 * angularFrequency,
        delay,
      },
      '--record-opacity': { delay, duration: 0.18 },
    },
  },
  exit: { ...collapsed, transition: { duration: 0.18, ease: 'easeIn' } },
} satisfies MotionProps;
