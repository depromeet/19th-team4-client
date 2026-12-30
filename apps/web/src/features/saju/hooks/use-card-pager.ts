import { animate, type MotionValue, useMotionValue, useMotionValueEvent } from 'motion/react';
import { type RefObject, useEffect, useEffectEvent, useRef, useState } from 'react';

import { clamp, easeInOutCubic, easeOutCubic } from '@/shared/utils/easing';

/** 버튼, 휠, 키보드로 넘길 때 */
const GLIDE_S = 0.95;
/** 손을 뗀 뒤 */
const SETTLE_S = 0.72;
/** 이만큼(px) 움직여야 넘기기로 본다. */
const DRAG_SLOP = 7;
const DRAG_RATIO = 1.15;
/** 첫 화면에서 아래로 당길 때 */
const OVERSCROLL_RATIO = 0.3;
/** 화면 높이의 이만큼 밀거나, 이보다 빠르게(px/ms) 밀면 넘어간다. */
const NEXT_DISTANCE = 0.2;
const NEXT_SPEED = 0.25;
/** 손가락이 멈춘 뒤 이만큼(ms) 지나면 속도를 보지 않는다. */
const STOPPED_MS = 90;

type Drag = {
  id: number;
  x: number;
  y: number;
  /** 손가락을 댔을 때의 화면 번호와 자리 */
  from: number;
  start: number;
  vertical: boolean | null;
  lastY: number;
  lastAt: number;
  speed: number;
};

/** 이 거리에서 손을 놓았을 때 갈 방향 (-1, 0, 1) */
export function settleDirection(distance: number, speed: number) {
  if (Math.abs(speed) > NEXT_SPEED) return speed * distance < 0 ? 0 : Math.sign(speed);
  return Math.abs(distance) > NEXT_DISTANCE ? Math.sign(distance) : 0;
}

/**
 * 한 번에 한 장씩 넘기는 세로 화면. position 은 보고 있는 자리(0부터, 소수는 넘기는 중)이고
 * index 는 가장 가까운 화면이다.
 */
export function useCardPager(
  ref: RefObject<HTMLElement | null>,
  { count, enabled, still }: { count: number; enabled: boolean; still: boolean },
): {
  position: MotionValue<number>;
  index: number;
  goTo: (index: number, options?: { instant?: boolean }) => void;
} {
  const position = useMotionValue(0);
  const [index, setIndex] = useState(0);
  const gliding = useRef<{ stop: () => void }>(null);
  useMotionValueEvent(position, 'change', (value) =>
    setIndex(clamp(Math.round(value), 0, count - 1)),
  );

  const move = (target: number, duration: number, ease: (t: number) => number) => {
    const to = clamp(target, 0, count - 1);
    gliding.current?.stop();
    gliding.current = null;
    if (still || duration === 0) return position.set(to);
    const animation = animate(position, to, {
      duration,
      ease,
      onComplete: () => {
        if (gliding.current === animation) gliding.current = null;
      },
    });
    gliding.current = animation;
  };

  const goTo = (target: number, { instant = false } = {}) =>
    move(target, instant ? 0 : GLIDE_S, easeInOutCubic);
  const step = useEffectEvent((direction: number) => {
    if (!gliding.current) goTo(Math.round(position.get()) + direction);
  });
  const settle = useEffectEvent((target: number) => move(target, SETTLE_S, easeOutCubic));
  const stop = useEffectEvent(() => {
    gliding.current?.stop();
    gliding.current = null;
  });
  const last = count - 1;

  useEffect(() => {
    const element = ref.current;
    if (!element || !enabled) return;
    const controller = new AbortController();
    const { signal } = controller;
    let drag: Drag | null = null;

    element.addEventListener(
      'touchstart',
      (event) => {
        if (event.touches.length > 1) {
          // 넘기는 중에 다른 손가락이 닿으면 무시하고, 아니면 확대로 본다.
          if (!drag?.vertical) drag = null;
          return;
        }
        const touch = event.touches[0]!;
        drag = {
          id: touch.identifier,
          x: touch.clientX,
          y: touch.clientY,
          from: Math.round(position.get()),
          start: 0,
          vertical: null,
          lastY: touch.clientY,
          lastAt: event.timeStamp,
          speed: 0,
        };
      },
      { passive: true, signal },
    );

    element.addEventListener(
      'touchmove',
      (event) => {
        const touch = event.touches[0]!;
        if (!drag || touch.identifier !== drag.id) return;
        const dx = touch.clientX - drag.x;
        const dy = touch.clientY - drag.y;
        if (drag.vertical === null) {
          if (Math.hypot(dx, dy) < DRAG_SLOP) return;
          drag.vertical = Math.abs(dy) > Math.abs(dx);
          if (!drag.vertical) return;
          stop();
          drag.start = position.get();
          drag.y = drag.lastY = touch.clientY;
        }
        if (!drag.vertical) return;
        event.preventDefault();
        const height = element.clientHeight || 1;
        let target = drag.start + ((drag.y - touch.clientY) * DRAG_RATIO) / height;
        if (target < 0) target *= OVERSCROLL_RATIO;
        const min = drag.from === 0 ? target : drag.from - 1;
        position.set(clamp(target, min, Math.min(last, drag.from + 1)));
        const elapsed = event.timeStamp - drag.lastAt;
        if (elapsed > 0) {
          drag.speed = drag.speed * 0.4 + (0.6 * (drag.lastY - touch.clientY)) / elapsed;
          drag.lastAt = event.timeStamp;
          drag.lastY = touch.clientY;
        }
      },
      { passive: false, signal },
    );

    const release = (event: TouchEvent) => {
      const ended = drag;
      drag = null;
      if (!ended?.vertical) return;
      const speed = event.timeStamp - ended.lastAt > STOPPED_MS ? 0 : ended.speed;
      settle(ended.from + settleDirection(position.get() - ended.from, speed));
    };
    element.addEventListener('touchend', release, { signal });
    element.addEventListener('touchcancel', release, { signal });

    // 트랙패드는 한 번 밀어도 휠 이벤트가 이어서 온다. 잦아드는 이벤트는 같은 동작으로 본다.
    let lastWheelAt = 0;
    let lastDelta = 0;
    element.addEventListener(
      'wheel',
      (event) => {
        if (event.ctrlKey) return;
        event.preventDefault();
        const delta = Math.abs(event.deltaY);
        const now = performance.now();
        const same = now - lastWheelAt < 160 && delta <= lastDelta * 1.4 + 6;
        lastWheelAt = now;
        lastDelta = delta;
        if (!same && delta >= 4) step(Math.sign(event.deltaY));
      },
      { passive: false, signal },
    );

    document.addEventListener(
      'keydown',
      (event) => {
        const target = event.target as HTMLElement;
        // 버튼에서 누른 스페이스는 버튼을 누르는 키다.
        if (event.key === ' ' && target.closest('button, a')) return;
        const direction = { ArrowDown: 1, PageDown: 1, ' ': 1, ArrowUp: -1, PageUp: -1 }[event.key];
        if (!direction || event.altKey || event.ctrlKey || event.metaKey) return;
        event.preventDefault();
        step(direction);
      },
      { signal },
    );
    return () => {
      controller.abort();
      stop();
      // 넘기는 중에 화면이 숨겨지면 가까운 화면에 맞춘다.
      position.set(clamp(Math.round(position.get()), 0, last));
    };
  }, [enabled, last, position, ref]);

  return { position, index, goTo };
}
