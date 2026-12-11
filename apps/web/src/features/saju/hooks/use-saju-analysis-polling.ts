'use client';

import {
  getGetSajuAnalysisQueryKey,
  useGetSajuAnalysis,
  type ApiResultSajuAnalysisResponse,
} from '@moun/api';
import { useQueryClient } from '@tanstack/react-query';
import { useCallback, useEffect, useState } from 'react';

/** 서버 안내대로 1~2초마다 조회한다. */
const POLL_MS = 1_500;
/**
 * 폴링을 이어 가는 최대 시간. 지나도 끝나지 않으면 기다리기를 멈추고 다시 요청하게 한다.
 * 분석은 평균 30초쯤 걸리므로 넉넉히 1분을 기다린다.
 * 서버도 60초가 지난 PENDING 만 같은 requestKey 의 POST 로 다시 시작하므로 그보다 짧게 잡지 않는다.
 */
const MAX_WAIT_MS = 60_000;

// 렌더마다 새 함수를 만들지 않도록 밖에 둔다. (select 가 바뀌면 다시 계산한다)
const selectAnalysis = (response: ApiResultSajuAnalysisResponse) => response.data;

/**
 * 사주 분석이 끝날 때까지 조회한다. PENDING 인 동안만 폴링하고, 너무 오래 걸리면 멈춘다.
 * @param requestKey 조회할 분석. 없으면 조회하지 않는다.
 */
export function useSajuAnalysisPolling(requestKey: string | null) {
  const queryClient = useQueryClient();
  const [timedOut, setTimedOut] = useState(false);
  const { data, error, refetch } = useGetSajuAnalysis(requestKey ?? '', {
    query: {
      enabled: Boolean(requestKey),
      select: selectAnalysis,
      refetchInterval: (query) =>
        !timedOut && query.state.data?.data?.status === 'PENDING' ? POLL_MS : false,
    },
  });
  const pending = Boolean(requestKey) && (!data || data.status === 'PENDING');

  useEffect(() => {
    if (!pending || timedOut) return;
    const timer = setTimeout(() => setTimedOut(true), MAX_WAIT_MS);
    return () => clearTimeout(timer);
  }, [pending, timedOut]);

  const retry = useCallback(() => {
    setTimedOut(false);
    void refetch();
  }, [refetch]);

  /** 같은 requestKey 로 다시 요청한 POST 응답(지금 상태)으로 이어서 기다린다. PENDING 이면 폴링이 다시 돈다. */
  const resume = useCallback(
    (response: ApiResultSajuAnalysisResponse) => {
      if (!requestKey) return;
      setTimedOut(false);
      queryClient.setQueryData(getGetSajuAnalysisQueryKey(requestKey), response);
    },
    [queryClient, requestKey],
  );

  return { analysis: data, error, timedOut, retry, resume };
}
