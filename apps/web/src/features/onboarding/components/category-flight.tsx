import { animate, useMotionValue } from 'motion/react';
import * as m from 'motion/react-m';
import { useEffectEvent, useLayoutEffect, useRef, type RefObject } from 'react';

import {
  FLIGHT_ADVANCE_MS,
  GATHER_MS,
  GATHER_SPRING,
  LANDING_MS,
  LANDING_SPRING,
} from '@/features/onboarding/utils/category-motion';
import { cn } from '@/shared/utils/cn';

/** 가장 큰 크기로 한 번만 그리고 줄여서 쓴다. 글자 크기를 바꾸면 움직임이 끊긴다 */
const DRAWN_PX = 39;
const DRAWN_LINE_PX = 46;
const GATHERED_PX = 38;
/** 다음 화면 제목(text-headline)의 글자 크기 */
const TITLE_PX = 24;

/** 화면 좌표로 적은 글자의 왼쪽 끝, 세로 가운데, 글자 크기 */
export type FlightOrigin = { left: number; centerY: number; fontSize: number };

type CategoryFlightProps = {
  label: string;
  /** label 중 다음 화면 제목에 남는 앞부분 */
  lead: string;
  origin: FlightOrigin;
  /** 다음 화면으로 바뀌어 제목으로 들어가는 중 */
  landing: boolean;
  /** 다음 화면 제목에서 lead 가 놓인 자리 */
  targetRef: RefObject<HTMLElement | null>;
  onLanded: () => void;
};

/** 고른 고민 분야가 화면 가운데로 모였다가 다음 화면 제목의 첫 단어로 들어가는 글자 */
export function CategoryFlight({
  label,
  lead,
  origin,
  landing,
  targetRef,
  onLanded,
}: CategoryFlightProps) {
  const wordRef = useRef<HTMLSpanElement>(null);
  // 왼쪽 끝·세로 가운데를 기준으로 커지므로 x·y 가 곧 보이는 자리다.
  const x = useMotionValue(origin.left);
  const y = useMotionValue(origin.centerY - DRAWN_LINE_PX / 2);
  const scale = useMotionValue(origin.fontSize / DRAWN_PX);

  const handleLanded = useEffectEvent(onLanded);

  useLayoutEffect(() => {
    if (landing) {
      const target = targetRef.current?.getBoundingClientRect();
      const flights = target
        ? [
            animate(x, target.left, LANDING_SPRING),
            animate(y, target.top + target.height / 2 - DRAWN_LINE_PX / 2, LANDING_SPRING),
            animate(scale, TITLE_PX / DRAWN_PX, LANDING_SPRING),
          ]
        : [];
      const timer = setTimeout(() => handleLanded(), LANDING_MS);
      return () => {
        clearTimeout(timer);
        flights.forEach((flight) => flight.stop());
      };
    }

    const width = wordRef.current?.offsetWidth ?? 0;
    const centeredLeft = (fontSize: number) =>
      (window.innerWidth - (width * fontSize) / DRAWN_PX) / 2;
    const flights = [
      animate(x, centeredLeft(GATHERED_PX), GATHER_SPRING),
      animate(y, (window.innerHeight - DRAWN_LINE_PX) / 2, GATHER_SPRING),
      animate(scale, GATHERED_PX / DRAWN_PX, GATHER_SPRING),
    ];
    // 머무는 동안에도 멈춘 느낌이 들지 않게 아주 조금씩 커진다.
    const hold = { duration: (FLIGHT_ADVANCE_MS - GATHER_MS) / 1_000, ease: 'linear' } as const;
    const timer = setTimeout(() => {
      flights.push(animate(x, centeredLeft(DRAWN_PX), hold), animate(scale, 1, hold));
    }, GATHER_MS);
    return () => {
      clearTimeout(timer);
      flights.forEach((flight) => flight.stop());
    };
  }, [landing, scale, targetRef, x, y]);

  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-10">
      <m.div
        className="absolute top-1/2 left-1/2 h-60 w-90 -translate-1/2 bg-radial from-background-normal/62 to-background-normal/0 to-70%"
        initial={{ opacity: 0 }}
        animate={{ opacity: landing ? 0 : 1 }}
        transition={{ duration: landing ? 0.45 : GATHER_MS / 1_000 }}
      />
      <m.span
        ref={wordRef}
        className="absolute top-0 left-0 font-bold tracking-[-0.03em] whitespace-nowrap text-label-strong will-change-transform"
        style={{
          x,
          y,
          scale,
          originX: 0,
          originY: 0.5,
          fontSize: DRAWN_PX,
          lineHeight: `${DRAWN_LINE_PX}px`,
        }}
      >
        {lead}
        <span className={cn('transition-opacity duration-200', landing && 'opacity-0')}>
          {label.slice(lead.length)}
        </span>
      </m.span>
    </div>
  );
}
