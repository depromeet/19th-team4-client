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
      const shift = scroller.getBoundingClientRect().bottom - target.getBoundingClientRect().bottom;
      tower.style.setProperty('--stone-shift', `${shift}px`);
    };

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') select(null);
    }

    position();
    const observer = new ResizeObserver(position);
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
