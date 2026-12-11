'use client';

import { type RefObject, useEffect, useState } from 'react';

import { type SectionRange, sectionIndexAt, sectionRanges, settleTarget } from '../utils/paging';

const easeInOut = (x: number) => (x < 0.5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2);
const easeOut = (x: number) => 1 - (1 - x) ** 4;
/** 마지막 장에 이만큼 머물러야 닿은 것으로 본다. */
const END_DWELL_MS = 380;
/** 장을 넘긴 직후에는 남은 휠 관성을 무시한다. */
const COOLDOWN_MS = 260;

type Direction = 1 | -1;

const scrollToY = (top: number) => window.scrollTo({ top, behavior: 'instant' });
const clampTo = ({ top, end }: SectionRange, y: number) => Math.max(top, Math.min(end, y));
const isAtEdge = ({ top, end }: SectionRange, y: number, direction: Direction) =>
  direction > 0 ? y >= end - 1 : y <= top + 1;

/** 입력 칸의 키, 버튼 위의 스페이스(누르기)는 그대로 둔다. */
function isOwnKey(event: KeyboardEvent) {
  const owners =
    'input, textarea, select, [contenteditable]' + (event.key === ' ' ? ', button' : '');
  return event.target instanceof HTMLElement && !!event.target.closest(owners);
}

function keyDirection(event: KeyboardEvent): Direction | null {
  if (event.key === 'ArrowDown' || event.key === 'PageDown') return 1;
  if (event.key === 'ArrowUp' || event.key === 'PageUp') return -1;
  if (event.key === ' ') return event.shiftKey ? -1 : 1;
  return null;
}

/**
 * 장 단위 스크롤. 장 안은 자유롭게, 장 끝에서 한 번 더 밀면 다음 장으로 넘긴다.
 * 휠·키보드는 직접 처리하고, 터치는 관성 스크롤이 멈춘 뒤 가까운 장으로 붙인다.
 * 장은 container 바로 아래 `[data-section]`. 사용자가 넘겨 마지막 장에 닿으면 arrived 가 true 가 된다.
 */
export function useSectionPaging(containerRef: RefObject<HTMLElement | null>) {
  const [position, setPosition] = useState({ index: 0, count: 0, arrived: false });

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let lastSection: HTMLElement | undefined;
    let ranges: SectionRange[] = [];
    let frame = 0;
    let gliding = false;
    let coolUntil = 0;
    let touching = false;
    let touchStart: number | null = null;
    let lastWheel = 0;
    let edgePush = 0;
    let pushStartedAtEdge = false;
    let endTimer: ReturnType<typeof setTimeout> | undefined;
    let settleTimer: ReturnType<typeof setTimeout> | undefined;

    const current = () => sectionIndexAt(ranges, window.scrollY);
    const last = () => ranges.length - 1;

    const sync = () => {
      const index = current();
      setPosition((prev) => {
        const arrived = prev.arrived && index === last();
        return prev.index === index && prev.count === ranges.length && prev.arrived === arrived
          ? prev
          : { index, count: ranges.length, arrived };
      });
    };

    /** 카운트다운 중이면 그만둔다. (이전 장으로 넘기기 시작, 마지막 장 안으로 포커스, 탭 숨김) */
    const leaveEnd = () => {
      clearTimeout(endTimer);
      setPosition((prev) => (prev.arrived ? { ...prev, arrived: false } : prev));
    };

    /** 잠시 뒤에도 마지막 장이고 그 안에 포커스가 없으면 닿은 것으로 본다. (포커스가 있으면 그 버튼으로 넘어가게 둔다) */
    const scheduleEnd = () => {
      clearTimeout(endTimer);
      endTimer = setTimeout(() => {
        const stillAtEnd = !gliding && !touching && current() === last();
        if (stillAtEnd && !lastSection?.contains(document.activeElement)) {
          setPosition((prev) => ({ ...prev, arrived: true }));
        }
      }, END_DWELL_MS);
    };

    const measure = () => {
      const sections = [...container.querySelectorAll<HTMLElement>(':scope > [data-section]')];
      lastSection = sections.at(-1);
      ranges = sectionRanges(
        sections.map((element) => ({
          top: element.getBoundingClientRect().top + window.scrollY,
          height: element.offsetHeight,
        })),
        window.innerHeight,
        document.documentElement.scrollHeight - window.innerHeight,
      );
      sync();
    };

    type GlideOptions = { duration?: number; ease?: (x: number) => number; fromIndex?: number };
    /** fromIndex: 넘기기 시작한 장 (터치는 관성으로 이미 다음 장에 가 있을 수 있다) */
    const glide = (
      to: number,
      { duration, ease = easeInOut, fromIndex = current() }: GlideOptions = {},
    ) => {
      cancelAnimationFrame(frame);
      const from = window.scrollY;
      const distance = to - from;
      const finish = () => {
        gliding = false;
        coolUntil = performance.now() + COOLDOWN_MS;
        sync();
        // 다른 장에서 넘어왔을 때만 (마지막 장 안에서 제자리로 붙은 건 제외)
        if (fromIndex < last() && current() === last()) scheduleEnd();
      };
      if (reduceMotion || Math.abs(distance) < 1) {
        scrollToY(to);
        finish();
        return;
      }
      const total = duration ?? Math.max(520, Math.min(820, Math.abs(distance) * 0.85));
      const startedAt = performance.now();
      gliding = true;
      const step = (now: number) => {
        const progress = Math.min(1, (now - startedAt) / total);
        scrollToY(from + distance * ease(progress));
        if (progress < 1) frame = requestAnimationFrame(step);
        else finish();
      };
      frame = requestAnimationFrame(step);
    };

    const turn = (index: number, direction: Direction) => {
      const target = ranges[index + direction];
      if (target) glide(direction > 0 ? target.top : target.end, { fromIndex: index });
    };

    const onWheel = (event: WheelEvent) => {
      // 핀치 확대·가로 스크롤은 그대로 둔다.
      if (event.ctrlKey || Math.abs(event.deltaY) <= Math.abs(event.deltaX)) return;
      event.preventDefault();
      const now = performance.now();
      const newGesture = now - lastWheel > 200;
      lastWheel = now;
      if (gliding || now < coolUntil) {
        edgePush = 0;
        return;
      }
      const unit = event.deltaMode === 1 ? 32 : event.deltaMode === 2 ? window.innerHeight : 1;
      const dy = event.deltaY * unit;
      const direction: Direction = dy > 0 ? 1 : -1;
      if (direction < 0) leaveEnd();
      const index = current();
      const section = ranges[index];
      if (!section) return;
      const atEdge = isAtEdge(section, window.scrollY, direction);
      if (newGesture) {
        pushStartedAtEdge = atEdge;
        edgePush = 0;
      }
      if (atEdge) {
        // 경계에서 새로 밀면 바로, 스크롤하다 닿았으면 조금 더 밀어야 넘어간다.
        edgePush += dy;
        if (Math.abs(edgePush) > (pushStartedAtEdge ? 24 : 220)) {
          edgePush = 0;
          turn(index, direction);
        }
        return;
      }
      pushStartedAtEdge = false;
      edgePush = 0;
      scrollToY(clampTo(section, window.scrollY + dy));
    };

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return;
      const direction = keyDirection(event);
      if (direction === -1) leaveEnd();
      if (!direction || isOwnKey(event)) return;
      event.preventDefault();
      if (gliding) return;
      const index = current();
      const section = ranges[index];
      if (!section) return;
      const y = window.scrollY;
      if (isAtEdge(section, y, direction)) turn(index, direction);
      else
        glide(clampTo(section, y + direction * window.innerHeight * 0.7), {
          duration: 420,
          ease: easeOut,
        });
    };

    const settle = () => {
      if (touchStart === null || gliding || touching) return;
      const fromIndex = touchStart;
      touchStart = null;
      const target = settleTarget(ranges, fromIndex, window.scrollY);
      if (target !== null) glide(target, { duration: 520, ease: easeOut, fromIndex });
    };
    const onTouchStart = () => {
      leaveEnd();
      clearTimeout(settleTimer);
      cancelAnimationFrame(frame);
      gliding = false;
      touching = true;
      touchStart = current();
    };
    const onTouchEnd = () => {
      touching = false;
      clearTimeout(settleTimer);
      settleTimer = setTimeout(settle, 120);
    };
    const onTouchCancel = () => {
      touching = false;
      touchStart = null;
    };
    const onScroll = () => {
      if (gliding) return;
      sync();
      // 관성 스크롤이 멈추면 붙을 위치를 정한다.
      if (!touching && touchStart !== null) onTouchEnd();
    };

    measure();
    const resizeObserver = new ResizeObserver(measure);
    resizeObserver.observe(container);
    const listeners = new AbortController();
    const options = { signal: listeners.signal, passive: true };
    window.addEventListener('resize', measure, options);
    window.addEventListener('wheel', onWheel, { ...options, passive: false });
    window.addEventListener('keydown', onKeyDown, { signal: listeners.signal });
    window.addEventListener('touchstart', onTouchStart, options);
    window.addEventListener('touchend', onTouchEnd, options);
    window.addEventListener('touchcancel', onTouchCancel, options);
    window.addEventListener('scroll', onScroll, options);
    container.addEventListener(
      'focusin',
      (event) => {
        if (lastSection?.contains(event.target as Node)) leaveEnd();
      },
      options,
    );
    document.addEventListener(
      'visibilitychange',
      () => {
        if (document.hidden) leaveEnd();
      },
      options,
    );

    return () => {
      listeners.abort();
      resizeObserver.disconnect();
      cancelAnimationFrame(frame);
      clearTimeout(endTimer);
      clearTimeout(settleTimer);
    };
  }, [containerRef]);

  return position;
}
