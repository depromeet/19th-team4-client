'use client';

import { animate, useMotionValue } from 'motion/react';
import { useEffect, useRef, useState } from 'react';

import { cardRect, SHARE_SPRING, SHEET_TRAVEL } from '@/features/milestone/utils/share-layout';

/**
 * closed: 시트 없음 · opening: 화면이 카드로 줄어들고 시트가 올라오는 중 ·
 * open: 시트의 진짜 카드로 바꿔 보여준다 · closing: 반대로 커지며 돌아가는 중
 */
type ShareState = 'closed' | 'opening' | 'open' | 'closing';

/** 마일스톤 화면이 공유 시트의 카드로 줄어들고, 닫으면 반대로 커지며 돌아온다. (같은 스프링) */
export function useShareTransition(reducedMotion: boolean) {
  const progress = useMotionValue(0);
  const [state, setState] = useState<ShareState>('closed');
  const [index, setIndex] = useState(0);
  const carouselRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (state !== 'opening' && state !== 'closing') return;
    const opening = state === 'opening';
    const controls = animate(progress, opening ? 1 : 0, {
      ...(reducedMotion ? { duration: 0 } : SHARE_SPRING),
      onComplete: () => setState(opening ? 'open' : 'closed'),
    });
    return () => controls.stop();
  }, [state, progress, reducedMotion]);

  const open = () => {
    setIndex(0);
    setState('opening');
  };

  const close = () => {
    // 첫 번째 카드 자리로 돌아가며 커진다.
    setIndex(0);
    setState((current) => (current === 'closed' ? current : 'closing'));
  };

  /** 다 올라온 시트에서 카드 자리. 지금 시트가 내려가 있는 만큼 뺀다. */
  const target = () => {
    const rect = carouselRef.current?.getBoundingClientRect();
    if (!rect) return null;
    const lowered = (1 - progress.get()) * SHEET_TRAVEL;
    return cardRect(new DOMRect(rect.x, rect.y - lowered, rect.width, rect.height));
  };

  return { state, progress, index, setIndex, carouselRef, target, open, close };
}
