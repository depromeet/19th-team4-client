import { useEffect, useState } from 'react';

const STORAGE_KEY = 'moun:mission:redraw-guide-seen';

export function useRedrawGuide(eligible: boolean) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!eligible) return;

    let timer: ReturnType<typeof setTimeout>;
    const frame = requestAnimationFrame(() => {
      try {
        if (localStorage.getItem(STORAGE_KEY)) return;
        localStorage.setItem(STORAGE_KEY, '1');
      } catch {
        // 저장소가 차단돼도 상세 화면을 가리거나 매번 안내하지 않는다.
        return;
      }
      setOpen(true);
      timer = setTimeout(() => setOpen(false), 4000);
    });

    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(timer);
      setOpen(false);
    };
  }, [eligible]);

  return { open: eligible && open, close: () => setOpen(false) };
}
