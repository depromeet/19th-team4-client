import type { Element } from '@moun/api';
import { type MotionStyle, type MotionValue, useTransform } from 'motion/react';
import * as m from 'motion/react-m';
import type { ReactNode } from 'react';

import { cn } from '@/shared/utils/cn';

import { smoothstep } from '../../utils/easing';
import styles from './result.module.css';

type ResultCardProps = {
  index: number;
  label: string;
  active: boolean;
  position: MotionValue<number>;
  tone?: Element;
  className?: string;
  children: ReactNode;
};

/** 화면 한 장. 넘기는 만큼 흐려지며 옆 화면과 겹치지 않게 바뀐다. */
export function ResultCard({
  index,
  label,
  active,
  position,
  tone,
  className,
  children,
}: ResultCardProps) {
  const distance = useTransform(position, (value) => Math.min(Math.max(value - index, -1), 1));
  const opacity = useTransform(distance, (value) => 1 - smoothstep(0.06, 0.52, Math.abs(value)));
  const visibility = useTransform(distance, (value) =>
    Math.abs(value) < 0.6 ? 'visible' : 'hidden',
  );
  return (
    <m.section
      aria-label={label}
      inert={!active}
      data-card={index}
      data-on={active || undefined}
      data-tone={tone}
      className={cn(styles.card, className)}
      style={{ '--distance': distance, opacity, visibility } as MotionStyle}
    >
      {children}
    </m.section>
  );
}
