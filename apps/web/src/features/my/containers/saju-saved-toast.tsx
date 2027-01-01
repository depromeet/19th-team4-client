'use client';

import { useEffect, useEffectEvent } from 'react';

import { Toast } from '@/shared/components/ui/toast';
import { useToast } from '@/shared/hooks/use-toast';

import { clearSajuSaved, hasSajuSaved } from '../utils/saved-notice';

/** 사주 정보를 바꾸고 돌아오면 한 번 알린다. */
export function SajuSavedToast() {
  const { toast, showToast } = useToast();
  const notify = useEffectEvent(() => showToast('사주 정보를 바꿨어요', 'success'));
  useEffect(() => {
    if (!hasSajuSaved()) return;
    notify();
    // 개발 모드(StrictMode)가 effect 를 다시 실행해도 알릴 수 있게 지우는 일은 미룬다.
    const timer = setTimeout(clearSajuSaved);
    return () => clearTimeout(timer);
  }, []);
  if (!toast) return null;
  return (
    <div className="fixed inset-x-0 bottom-[calc(env(safe-area-inset-bottom)+1rem)] z-20 mx-auto max-w-120 px-4">
      <Toast variant={toast.variant}>{toast.message}</Toast>
    </div>
  );
}
