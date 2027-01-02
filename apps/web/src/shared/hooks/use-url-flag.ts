import { useEffect, useEffectEvent } from 'react';

/**
 * 다른 화면이나 서버가 주소에 남긴 일회성 표시(?loginError 등)를 한 번 알리고 주소에서 지운다.
 * 새로고침하면 다시 알리지 않는다.
 */
export function useUrlFlag(name: string, onFlag: (value: string) => void, enabled = true) {
  const notify = useEffectEvent(onFlag);
  useEffect(() => {
    if (!enabled) return;
    const url = new URL(window.location.href);
    const value = url.searchParams.get(name);
    if (value === null) return;
    notify(value);
    // 개발 모드(StrictMode)가 effect 를 다시 실행해도 한 번 더 알릴 수 있게 지우는 일은 미룬다.
    const timer = setTimeout(() => {
      url.searchParams.delete(name);
      window.history.replaceState(window.history.state, '', url);
    });
    return () => clearTimeout(timer);
  }, [name, enabled]);
}
