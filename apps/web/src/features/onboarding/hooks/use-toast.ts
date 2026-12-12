import { useEffect, useRef, useState } from 'react';

type Feedback = {
  message: string;
  variant: 'offline' | 'error';
};

export function useToast() {
  const [toast, setToast] = useState<Feedback | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  function showToast(message: string, variant: Feedback['variant'] = 'error') {
    clearTimeout(timer.current);
    setToast({ message, variant });
    timer.current = setTimeout(() => setToast(null), 3000);
  }

  useEffect(() => () => clearTimeout(timer.current), []);

  return { toast, showToast };
}
