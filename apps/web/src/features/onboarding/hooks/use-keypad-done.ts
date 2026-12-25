import { useEffect, useRef, type FocusEvent } from 'react';

/** 화면을 눌러 포커스가 빠진 것으로 보는 시간 */
const POINTER_BLUR_MS = 500;

/**
 * iOS 숫자 키패드에는 Enter 가 없어, 키보드 위 '완료'로 닫은 것을 Enter 로 본다.
 * '완료'는 화면을 누르지 않고 포커스만 빼므로, 최근에 화면을 누르지 않은 blur 로 가려낸다.
 * 돌려준 함수를 입력칸의 onBlur 에 넘긴다.
 */
export function useKeypadDone(onDone?: () => void) {
  const lastPointerAt = useRef(-Infinity);

  useEffect(() => {
    const record = () => {
      lastPointerAt.current = performance.now();
    };
    document.addEventListener('pointerdown', record, true);
    return () => document.removeEventListener('pointerdown', record, true);
  }, []);

  return (event: FocusEvent<HTMLInputElement>) => {
    const input = event.currentTarget;
    if (
      !onDone ||
      event.relatedTarget ||
      !window.matchMedia('(pointer: coarse)').matches ||
      performance.now() - lastPointerAt.current < POINTER_BLUR_MS
    )
      return;
    // 앱을 옮기거나 입력칸이 사라져서 빠진 포커스는 '완료'가 아니다.
    setTimeout(() => {
      if (input.isConnected && document.hasFocus() && document.activeElement !== input) onDone();
    });
  };
}
