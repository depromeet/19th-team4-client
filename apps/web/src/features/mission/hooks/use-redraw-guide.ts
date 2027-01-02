import { useEffect, useState } from 'react';

import { markRedrawGuideSeen } from '../utils/redraw-guide-storage';

export function useRedrawGuide(eligible: boolean) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!eligible) return;
    // 실제로 화면이 표시될 때만 최초 노출로 기록한다.
    const frame = requestAnimationFrame(() => setOpen(markRedrawGuideSeen()));
    return () => {
      cancelAnimationFrame(frame);
      setOpen(false);
    };
  }, [eligible]);

  useEffect(() => {
    if (!open) return;
    const timer = setTimeout(() => setOpen(false), 4000);
    return () => clearTimeout(timer);
  }, [open]);

  return { open: eligible && open, close: () => setOpen(false) };
}
