import type { StoneResponse } from '@moun/api/server';
import { useLayoutEffect, useState, type RefObject } from 'react';

export function useStoneSelection(
  towerRef: RefObject<HTMLDivElement | null>,
  scrollRef: RefObject<HTMLDivElement | null>,
  stones: StoneResponse[] | undefined,
) {
  const [selectedId, select] = useState<number | null>(null);
  const selected = stones?.find((stone) => stone.id === selectedId);

  useLayoutEffect(() => {
    const tower = towerRef.current;
    const content = tower?.parentElement;
    const scroller = scrollRef.current;
    if (!tower || !content || !scroller || !selected) return;
    const target = tower.querySelector<HTMLElement>('[data-selected="true"]');
    if (!target) return;

    const position = () => {
      // 슬롯 간 상대 거리를 재면 진입 중 돌탑 전체의 Y 이동량이 상쇄된다.
      const rect = target.getBoundingClientRect();
      const base = tower.getBoundingClientRect().bottom;
      const remainingScroll =
        content.getBoundingClientRect().bottom - scroller.getBoundingClientRect().bottom;
      const shift = base - rect.bottom - remainingScroll;
      tower.style.setProperty('--stone-shift', `${shift}px`);
    };

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') select(null);
    }

    position();
    const observer = new ResizeObserver(position);
    observer.observe(tower);
    observer.observe(content);
    observer.observe(scroller);
    window.addEventListener('resize', position);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', position);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [selected, stones, towerRef, scrollRef]);

  return { selected, select };
}
