'use client';

import { useEffect, useState } from 'react';

/** Figma 10 「로딩은 약 4초」. 분석이 빨리 끝나도 단계를 하나씩 읽을 수 있게 한다. */
const FIRST_STEP_MS = 950;
const STEP_MS = 850;
/** 마지막 단계를 마친 모습을 보여주는 시간 */
const FINISH_MS = 500;

/**
 * 분석 단계 진행 상태. 마지막 단계는 분석이 끝날 때까지 진행 중으로 남고, 실패하면 그 단계에서 멈춘다.
 * @returns completed 완료한 단계 수, finished 모든 단계를 보여줬는지
 */
export function useAnalysisProgress(stepCount: number, done: boolean, failed = false) {
  const [completed, setCompleted] = useState(0);
  const [finished, setFinished] = useState(false);
  const halted = failed || (!done && completed >= stepCount - 1);

  useEffect(() => {
    if (completed >= stepCount || halted) return;
    const timer = setTimeout(
      () => setCompleted((count) => count + 1),
      completed === 0 ? FIRST_STEP_MS : STEP_MS,
    );
    return () => clearTimeout(timer);
  }, [completed, stepCount, halted]);

  const allDone = completed >= stepCount;
  useEffect(() => {
    if (!allDone) return;
    const timer = setTimeout(() => setFinished(true), FINISH_MS);
    return () => clearTimeout(timer);
  }, [allDone]);

  return { completed, finished };
}
