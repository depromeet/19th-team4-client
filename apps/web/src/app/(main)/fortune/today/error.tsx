'use client';

import { TodayFortuneError } from '@/features/fortune/containers/today-fortune-error';

export default function Error(props: { error: Error & { digest?: string }; reset: () => void }) {
  return <TodayFortuneError {...props} />;
}
