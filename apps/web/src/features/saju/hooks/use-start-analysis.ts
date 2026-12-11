'use client';

import { requestSajuAnalysis, type Topic } from '@moun/api';
import { useMutation } from '@tanstack/react-query';
import { useCallback, useEffect, useRef, useState } from 'react';

import { updateFlowDraft, type FlowDraft } from '@/shared/stores/flow-draft';

import { toAnalysisRequest } from '../utils/analysis-request';

/** 가장 최근에 시작한 분석 시도. 이전 시도의 늦은 응답은 초안에 쓰지 않는다. */
let latestAttempt = 0;

type UseStartAnalysisParams = {
  /** URL 에 이미 분석이 있으면 새로 시작하지 않는다. */
  reading: string | null;
  profile: FlowDraft['profile'];
  topic: Topic | null;
};

/**
 * 이 화면의 분석을 접수한다. 입력이 갖춰지고 이어 갈 분석이 없으면 한 번 자동으로 시작한다.
 * 다시 보낼 때도 같은 requestKey 를 써서, 서버가 분석을 새로 만들지 않고 이어 가게 한다.
 */
export function useStartAnalysis({ reading, profile, topic }: UseStartAnalysisParams) {
  const [createdReadingId, setCreatedReadingId] = useState<string>();
  const started = useRef(false);
  const [requestKey] = useState(() => crypto.randomUUID());

  const { mutate, error } = useMutation({
    mutationFn: async (data: Parameters<typeof requestSajuAnalysis>[0]) => {
      const attempt = ++latestAttempt;
      await requestSajuAnalysis(data);
      setCreatedReadingId(data.requestKey);
      if (attempt === latestAttempt) updateFlowDraft({ readingId: data.requestKey });
    },
  });

  const start = useCallback(() => {
    if (!profile || !topic) return;
    started.current = true;
    updateFlowDraft({ readingId: undefined });
    mutate(toAnalysisRequest(requestKey, profile, topic));
  }, [mutate, profile, requestKey, topic]);

  useEffect(() => {
    if (!reading && !started.current) start();
  }, [reading, start]);

  return { createdReadingId, createError: error, start };
}
