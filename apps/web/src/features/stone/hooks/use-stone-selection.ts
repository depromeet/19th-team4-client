import type { StoneResponse } from '@moun/api/server';
import { useLayoutEffect, useRef, type RefObject } from 'react';

import { useOverlayState } from '@/shared/hooks/use-overlay-state';

export function useStoneSelection(
  towerRef: RefObject<HTMLDivElement | null>,
  scrollRef: RefObject<HTMLDivElement | null>,
  stones: StoneResponse[] | undefined,
) {
  const screenRef = useRef<HTMLElement>(null);
  const [selectedId, select] = useOverlayState<number>('stoneRecord');
  const selected = stones?.find((stone) => stone.id === selectedId);

  useLayoutEffect(() => {
    const screen = screenRef.current;
    const tower = towerRef.current;
    const content = tower?.parentElement;
    const scroller = scrollRef.current;
    if (!screen || !tower || !content || !scroller || !selected) return;
    const missions = tower.querySelectorAll<HTMLElement>('[data-mission="true"]');
    const first = missions[0];
    const target = tower.querySelector<HTMLElement>('[data-selected="true"]');
    if (!first || !target) return;

    const position = () => {
      // 슬롯 간 상대 거리를 재면 진입 중 돌탑 전체의 Y 이동량이 상쇄된다.
      const rect = target.getBoundingClientRect();
      const firstBottom = first.getBoundingClientRect().bottom;
      const remainingScroll =
        content.getBoundingClientRect().bottom - scroller.getBoundingClientRect().bottom;
      const shift = firstBottom - rect.bottom - remainingScroll;
      const offset = tower.getBoundingClientRect().bottom - firstBottom;
      screen.style.setProperty('--mission-offset', `${offset}px`);
      screen.style.setProperty('--selected-height', `${rect.height}px`);
      tower.style.setProperty('--stone-shift', `${shift}px`);
    };

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') select(null);
    }

    position();
    const observer = new ResizeObserver(position);
    observer.observe(tower);
    missions.forEach((mission) => observer.observe(mission));
    observer.observe(scroller);
    window.addEventListener('resize', position);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', position);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [selected, stones, towerRef, scrollRef, select]);

  return { screenRef, selected, select };
}
