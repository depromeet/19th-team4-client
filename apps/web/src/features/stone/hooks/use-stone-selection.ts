import type { StoneResponse } from '@moun/api/server';
import { useEffect, useState } from 'react';

export function useStoneSelection(stones: StoneResponse[] | undefined) {
  const [selectedId, select] = useState<number | null>(null);
  const selected = stones?.find((stone) => stone.id === selectedId);

  useEffect(() => {
    if (!selected) return;

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') select(null);
    }

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selected]);

  return { selected, select };
}
