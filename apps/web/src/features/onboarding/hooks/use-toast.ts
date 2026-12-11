'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { preload } from 'react-dom';

import { TOAST_ICON_SRC } from '@/features/onboarding/components/ui/toast';

const TOAST_DURATION_MS = 3000;

/** 문구를 3초 동안 보여주는 토스트 상태. 같은 문구를 다시 띄우면 시간이 처음부터 다시 흐른다 */
export function useToast() {
  // 오프라인 토스트도 아이콘이 깨지지 않도록 화면 진입 시 미리 받아 둔다
  preload(TOAST_ICON_SRC, { as: 'image' });

  const [message, setMessage] = useState<string | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout>>(undefined);

  const showToast = useCallback((nextMessage: string) => {
    clearTimeout(timerRef.current);
    setMessage(nextMessage);
    timerRef.current = setTimeout(() => setMessage(null), TOAST_DURATION_MS);
  }, []);

  useEffect(() => () => clearTimeout(timerRef.current), []);

  return { toastMessage: message, showToast };
}
