import { act, renderHook } from '@testing-library/react';

import { useAnalysisProgress } from './use-analysis-progress';

describe('useAnalysisProgress', () => {
  // 단계가 넘어갈 때마다 다시 렌더링되어야 다음 타이머가 잡히므로 한 단계씩 흘린다.
  const tick = (ms: number, times = 1) => {
    for (let i = 0; i < times; i++) act(() => vi.advanceTimersByTime(ms));
  };

  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it('분석이 끝날 때까지 마지막 단계에서 기다렸다가, 끝나면 모두 완료한다', () => {
    const { result, rerender } = renderHook(({ done }) => useAnalysisProgress(4, done), {
      initialProps: { done: false },
    });

    tick(1_000, 10);
    expect(result.current).toEqual({ completed: 3, finished: false });

    rerender({ done: true });
    tick(1_000);
    expect(result.current).toEqual({ completed: 4, finished: true });
  });

  it('분석이 먼저 끝나도 단계마다 최소 1초를 보여준다', () => {
    const { result } = renderHook(() => useAnalysisProgress(4, true));
    tick(999);
    expect(result.current.completed).toBe(0);
    tick(1);
    tick(1_000, 3);
    expect(result.current).toEqual({ completed: 4, finished: true });
  });
});
