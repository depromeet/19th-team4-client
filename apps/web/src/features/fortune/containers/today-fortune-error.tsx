'use client';

import * as Sentry from '@sentry/nextjs';
import { useEffect } from 'react';

import { FortuneHeader } from '@/features/fortune/components/fortune-header';
import { StateMessage, StateMessageButton } from '@/shared/components/state-message';

type TodayFortuneErrorProps = {
  error: Error & { digest?: string };
  reset: () => void;
};

/** 32 · B · 운세 불러오기 실패 (Figma `354:2284`) */
export function TodayFortuneError({ error, reset }: TodayFortuneErrorProps) {
  useEffect(() => {
    Sentry.captureException(error);
  }, [error]);

  return (
    <div className="flex flex-1 flex-col">
      <FortuneHeader />
      <StateMessage
        role="alert"
        title="오늘의 운세를 불러오지 못했어요"
        description={'잠시 후 다시 시도해주세요.\n쌓아둔 돌탑은 그대로 남아 있어요.'}
        action={<StateMessageButton onClick={reset}>다시 시도</StateMessageButton>}
      />
    </div>
  );
}
