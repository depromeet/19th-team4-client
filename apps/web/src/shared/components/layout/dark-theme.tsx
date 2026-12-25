'use client';

import { useLayoutEffect, useRef } from 'react';

/**
 * 시스템 설정과 상관없이 화면 테마를 정한다. (theme.css, globals.css 의 `:has([data-theme])`)
 * Activity 가 화면을 숨기면 표시를 떼어, 숨은 이전 화면 때문에 다음 화면까지 테마가 바뀌지 않게 한다.
 */
function ForcedTheme({ theme }: { theme: 'dark' | 'light' }) {
  const ref = useRef<HTMLSpanElement>(null);
  useLayoutEffect(() => {
    const element = ref.current;
    element?.setAttribute('data-theme', theme);
    return () => element?.removeAttribute('data-theme');
  }, [theme]);
  return <span ref={ref} hidden data-theme={theme} />;
}

/** 라이트 시안이 없는 화면을 다크로 둔다. */
export function DarkTheme() {
  return <ForcedTheme theme="dark" />;
}

/** 다크 시안이 없는 화면을 라이트로 둔다. */
export function LightTheme() {
  return <ForcedTheme theme="light" />;
}
