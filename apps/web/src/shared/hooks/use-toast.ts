import { useEffect, useState } from 'react';

type Feedback = {
  message: string;
  variant: 'default' | 'success' | 'offline' | 'error';
};

/** 화면 하나에 Toast 하나를 잠시 띄운다. */
export function useToast() {
  const [toast, setToast] = useState<Feedback | null>(null);

  // Activity 로 숨겨지면 effect 가 정리되므로, 타이머와 함께 Toast 도 비워 다시 보일 때 남지 않게 한다.
  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 3000);
    return () => clearTimeout(timer);
  }, [toast]);
  useEffect(() => () => setToast(null), []);

  const showToast = (message: string, variant: Feedback['variant']) =>
    setToast({ message, variant });

  return { toast, showToast };
}
