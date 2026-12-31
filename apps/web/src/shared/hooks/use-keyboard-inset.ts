import { useSyncExternalStore } from 'react';

function subscribe(listener: () => void) {
  const viewport = window.visualViewport;
  viewport?.addEventListener('resize', listener);
  viewport?.addEventListener('scroll', listener);
  return () => {
    viewport?.removeEventListener('resize', listener);
    viewport?.removeEventListener('scroll', listener);
  };
}

function getInset() {
  const viewport = window.visualViewport;
  // 손가락으로 확대한 상태는 키보드가 아니다.
  if (!viewport || viewport.scale > 1.01) return 0;
  return Math.max(0, Math.round(window.innerHeight - viewport.height - viewport.offsetTop));
}

/** 화면 아래를 가린 키보드의 높이(px). 키보드가 화면 크기를 줄이는 환경에서는 0 이다. */
export function useKeyboardInset(): number {
  return useSyncExternalStore(subscribe, getInset, () => 0);
}
