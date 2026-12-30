'use client';

import { animate, useMotionValue, useMotionValueEvent, useTransform } from 'motion/react';
import * as m from 'motion/react-m';
import { useEffect, useId, useRef, useState } from 'react';

import { cn } from '@/shared/utils/cn';

import { easeInOutCubic } from '../../../utils/easing';
import type { ResultView } from '../../../utils/result-view';
import { CardLines, CardTitle } from '../result-text';
import styles from '../result.module.css';

/** Figma 그래프 상자 (402×226) 안의 좌표 */
const WIDTH = 402;
const HEIGHT = 226;
const START_X = 50;
const END_X = 351.9;
const HIGH_Y = 80.8;
const LOW_Y = 148.1;
const FLOOR_Y = 191;

/** 오르는 선의 모양은 Figma 그대로이고, 내려가면 위아래를 뒤집는다. */
function scorePath(change: number) {
  if (change === 0) {
    const middle = (HIGH_Y + LOW_Y) / 2;
    return { path: `M${START_X} ${middle}H${END_X}`, startY: middle, endY: middle };
  }
  const flip = (y: number) => (change > 0 ? y : HIGH_Y + LOW_Y - y);
  const startY = flip(LOW_Y);
  const endY = flip(HIGH_Y);
  return {
    path: `M${START_X} ${startY}C141.2 ${startY} 206.4 ${flip(87.3)} ${END_X} ${endY}`,
    startY,
    endY,
  };
}

const x = (value: number) => `${(value / WIDTH) * 100}%`;
const y = (value: number) => `${(value / HEIGHT) * 100}%`;

type KeywordCardProps = {
  view: ResultView['keyword'];
  labels: ResultView['labels'];
  active: boolean;
  still: boolean;
};

/** 11-5 내년 운세 키워드 */
export function KeywordCard({ view, labels, active, still }: KeywordCardProps) {
  const gradientId = useId();
  const clipId = useId();
  const lineRef = useRef<SVGPathElement>(null);
  const from = view.from.score;
  const to = view.to.score;
  const { path, startY, endY } = scorePath(from === null || to === null ? 1 : to - from);

  const progress = useMotionValue(still ? 1 : 0);
  const [settled, setSettled] = useState(still);
  const [score, setScore] = useState(still ? to : from);
  const pointX = useMotionValue(still ? END_X : START_X);
  const pointY = useMotionValue(still ? endY : startY);
  const left = useTransform(pointX, x);
  const top = useTransform(pointY, y);
  const dashOffset = useTransform(progress, (value) => 1 - value);

  useMotionValueEvent(progress, 'change', (value) => {
    const line = lineRef.current;
    if (!line) return;
    const point = line.getPointAtLength(line.getTotalLength() * value);
    pointX.set(point.x);
    pointY.set(point.y);
    if (from !== null && to !== null) setScore(Math.round(from + (to - from) * value));
  });

  // 점수가 선을 따라 올라간다. 화면을 벗어나면 처음으로 되돌린다.
  useEffect(() => {
    if (!active || still) return;
    const animation = animate(progress, 1, {
      delay: 0.65,
      duration: 1.3,
      ease: easeInOutCubic,
      onComplete: () => setSettled(true),
    });
    return () => {
      animation.stop();
      progress.set(0);
      setSettled(false);
    };
  }, [active, progress, still]);

  return (
    <>
      <CardTitle eyebrow={view.eyebrow}>{view.title}</CardTitle>
      <div
        data-settled={settled || undefined}
        className="relative -mx-6 my-(--block-gap) aspect-402/226 text-body-sm"
      >
        <svg
          aria-hidden
          viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
          className="size-full overflow-visible text-accent-normal"
        >
          <linearGradient id={gradientId} x1="0" x2="0" y1="0" y2="1">
            <stop offset="0" stopColor="currentColor" stopOpacity={0.22} />
            <stop offset="1" stopColor="currentColor" stopOpacity={0} />
          </linearGradient>
          <clipPath id={clipId}>
            <m.rect x="0" y="0" height={HEIGHT} width={pointX} />
          </clipPath>
          <path
            d={`${path}V${FLOOR_Y}H${START_X}Z`}
            fill={`url(#${gradientId})`}
            clipPath={`url(#${clipId})`}
          />
          <path d={`M24 ${FLOOR_Y + 0.5}H378`} className="stroke-line-normal" />
          <m.path
            ref={lineRef}
            d={path}
            pathLength={1}
            fill="none"
            stroke="currentColor"
            strokeWidth={2.6}
            strokeLinecap="round"
            strokeDasharray="1"
            style={{ strokeDashoffset: dashOffset }}
          />
        </svg>
        <span
          className="absolute size-2 -translate-1/2 rounded-full bg-label-disabled"
          style={{ left: x(START_X), top: y(startY) }}
        />
        <p
          className={cn(
            styles.settled,
            'absolute w-max -translate-x-1/2 -translate-y-full pb-4.25 text-label-alternative',
          )}
          style={{ left: x(START_X), top: y(startY) }}
        >
          {from === null ? (
            <span className="block translate-x-[calc(50%-1.625rem)]">{view.from.fieldName}</span>
          ) : (
            `${from}점`
          )}
        </p>
        <m.div className="absolute size-0" style={{ left, top }}>
          <span className={cn(styles.glow, 'absolute -inset-4 rounded-full bg-accent-normal/20')} />
          <span className="absolute -inset-[7px] rounded-full border-[2.5px] border-background-normal bg-accent-normal" />
          <p
            className={cn(
              'absolute bottom-5.5 w-max rounded-[8px] bg-background-tooltip px-2 py-[3px] font-semibold text-label-inverse tabular-nums',
              to === null ? '-right-6.5' : '-translate-x-1/2',
            )}
          >
            {to === null ? view.to.fieldName : `${score ?? to}점`}
          </p>
        </m.div>
        <span
          className="absolute -translate-x-1/2 text-caption text-label-assistive"
          style={{ left: x(START_X), top: y(200.6) }}
        >
          {labels.past}
        </span>
        <span
          className={cn(
            'absolute -translate-x-1/2 text-caption motion-safe:transition-colors',
            settled ? 'text-accent-strong' : 'text-label-assistive',
          )}
          style={{ left: x(END_X), top: y(200.6) }}
        >
          {labels.target}
        </span>
      </div>
      <CardLines lines={view.lines} />
    </>
  );
}
