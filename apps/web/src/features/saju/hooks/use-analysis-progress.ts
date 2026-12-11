'use client';

import { useEffect, useState } from 'react';

/** 단계 하나를 보여주는 최소 시간. 분석이 빨리 끝나도 단계를 읽을 수 있게 한다. */
export const STEP_MS = 900;
/** 분석이 끝난 뒤 남은 단계를 넘기는 시간 */
export const FINISH_STEP_MS = 350;

/**
 * 분석 단계 진행 상태. 마지막 단계는 분석이 끝날 때까지 진행 중으로 남는다.
 * @returns completed 완료한 단계 수, finished 모든 단계를 보여줬는지
 */
export function useAnalysisProgress(stepCount: number, done: boolean) {
  const [completed, setCompleted] = useState(0);
  const waitingForResult = !done && completed >= stepCount - 1;

  useEffect(() => {
    if (completed >= stepCount || waitingForResult) return;
    const timer = setTimeout(
      () => setCompleted((count) => count + 1),
      done ? FINISH_STEP_MS : STEP_MS,
    );
    return () => clearTimeout(timer);
  }, [completed, done, stepCount, waitingForResult]);

  return { completed, finished: completed >= stepCount };
}
