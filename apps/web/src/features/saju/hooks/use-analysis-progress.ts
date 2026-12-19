'use client';

import { useEffect, useState } from 'react';

/** 단계 하나를 보여주는 최소 시간 (Figma 06: 단계당 최소 1초). 분석이 빨리 끝나도 단계를 읽을 수 있게 한다. */
const STEP_MS = 1_000;

/**
 * 분석 단계 진행 상태. 마지막 단계는 분석이 끝날 때까지 진행 중으로 남고, 실패하면 그 단계에서 멈춘다.
 * @returns completed 완료한 단계 수, finished 모든 단계를 보여줬는지
 */
export function useAnalysisProgress(stepCount: number, done: boolean, failed = false) {
  const [completed, setCompleted] = useState(0);
  const halted = failed || (!done && completed >= stepCount - 1);

  useEffect(() => {
    if (completed >= stepCount || halted) return;
    const timer = setTimeout(() => setCompleted((count) => count + 1), STEP_MS);
    return () => clearTimeout(timer);
  }, [completed, stepCount, halted]);

  return { completed, finished: completed >= stepCount };
}
