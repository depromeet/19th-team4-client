'use client';

import { useCallback, useEffect, useState } from 'react';

// 같은 화면에서 내용을 바꿔도 뒤로 가기 한 번에 오버레이만 닫힌다.
export function useOverlayState<T>(key: string) {
  const [value, setValue] = useState<T | null>(null);

  useEffect(() => {
    function sync() {
      setValue(window.history.state?.[key] ?? null);
    }
    sync();
    window.addEventListener('popstate', sync);
    return () => window.removeEventListener('popstate', sync);
  }, [key]);

  const setOverlay = useCallback(
    (next: T | null) => {
      const history = window.history;
      const open = history.state?.[key] != null;
      if (next === null) {
        if (open) history.back();
        return;
      }
      if (open) history.replaceState({ [key]: next }, '');
      else history.pushState({ [key]: next }, '');
      setValue(next);
    },
    [key],
  );

  return [value, setOverlay] as const;
}
