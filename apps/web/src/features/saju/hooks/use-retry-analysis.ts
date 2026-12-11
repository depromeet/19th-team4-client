'use client';

import {
  requestSajuAnalysis,
  type ApiResultSajuAnalysisResponse,
  type SajuAnalysisStatus,
  type Topic,
} from '@moun/api';
import { useMutation } from '@tanstack/react-query';
import { useEffect, useRef } from 'react';

import type { FlowDraft } from '@/shared/stores/flow-draft';

import { toAnalysisRequest } from '../utils/analysis-request';

type UseRetryAnalysisParams = {
  reading: string | null;
  profile: FlowDraft['profile'];
  topic: Topic | null;
  status: SajuAnalysisStatus | undefined;
  /** 다시 요청한 POST 응답(지금 상태)으로 이어서 기다린다. */
  onResponse: (response: ApiResultSajuAnalysisResponse) => void;
};

/**
 * 실패했거나 오래 멈춘 분석을 같은 requestKey 와 같은 입력으로 다시 POST 한다.
 * (새 requestKey 를 만들면 별개의 새 분석이 되고, GET 은 분석을 다시 시작하지 않는다)
 *
 * 서버 분석은 같은 입력이어도 가끔 실패하고 다시 요청하면 대개 끝난다. 그래서 FAILED 를 받았는데
 * 아직 다시 요청한 적이 없으면, 실패 화면 없이 한 번만 자동으로 다시 요청한다.
 */
export function useRetryAnalysis({
  reading,
  profile,
  topic,
  status,
  onResponse,
}: UseRetryAnalysisParams) {
  const {
    mutate,
    isIdle: neverRetried,
    isPending: retrying,
    error,
  } = useMutation({
    mutationFn: (data: Parameters<typeof requestSajuAnalysis>[0]) => requestSajuAnalysis(data),
    onSuccess: onResponse,
  });

  // 입력을 알 수 없는 분석(다른 기기에서 연 링크 등)은 같은 입력으로 다시 보낼 수 없다.
  const body = reading && profile && topic ? toAnalysisRequest(reading, profile, topic) : null;

  const autoRetrying = status === 'FAILED' && neverRetried && body !== null;
  // 요청 상태가 반영되기 전에 다시 렌더돼도 한 번만 보낸다.
  const autoRetried = useRef(false);
  useEffect(() => {
    if (!autoRetrying || !body || autoRetried.current) return;
    autoRetried.current = true;
    mutate(body);
  }, [autoRetrying, body, mutate]);

  return {
    /** 같은 입력으로 다시 보낼 수 있는지 */
    canRetry: body !== null,
    retry: () => body && mutate(body),
    /** 다시 요청하는 중이거나 곧 자동으로 보낼 차례. 이때는 이전 실패를 보여주지 않는다. */
    busy: retrying || autoRetrying,
    error,
  };
}
