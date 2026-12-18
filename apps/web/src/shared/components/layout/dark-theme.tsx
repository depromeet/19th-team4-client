'use client';

import { useLayoutEffect, useRef } from 'react';

/**
 * 라이트 시안이 없는 화면을 다크로 둔다. (theme.css 의 `:has([data-theme='dark'])`)
 * Activity 가 화면을 숨기면 표시를 떼어, 숨은 이전 화면 때문에 다음 화면까지 다크가 되지 않게 한다.
 */
export function DarkTheme() {
  const ref = useRef<HTMLSpanElement>(null);
  useLayoutEffect(() => {
    const element = ref.current;
    element?.setAttribute('data-theme', 'dark');
    return () => element?.removeAttribute('data-theme');
  }, []);
  return <span ref={ref} hidden data-theme="dark" />;
}
