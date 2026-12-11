'use client';

import {
  getGetSajuAnalysisQueryKey,
  useGetSajuAnalysis,
  useRequestSajuAnalysis,
} from '@moun/api/server';
import { useQueryClient } from '@tanstack/react-query';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useQueryState } from 'nuqs';
import { useCallback, useEffect, useRef, useState } from 'react';

import { errorMessage } from '@/shared/components/client-boundary';
import { StateMessage, StateMessageButton } from '@/shared/components/state-message';
import { readFlowDraft, updateFlowDraft, useFlowDraft } from '@/shared/stores/flow-draft';

import { AnalyzingSteps } from '../components/analyzing-steps';
import { AnalyzingTitle } from '../components/analyzing-view';
import { useAnalysisProgress } from '../hooks/use-analysis-progress';
import { useSajuAnalysisPolling } from '../hooks/use-saju-analysis-polling';
import { toAnalysisRequest } from '../utils/analysis-request';
import { analyzingSearchParams } from '../utils/search-params';
import { analysisSteps, concernCategoryFromSlug } from '../utils/topic';

const POLL_MS = 1_500;
const MAX_WAIT_MS = 60_000;

// Activity가 보존한 시도는 뒤로/앞으로 갈 때만 이어서 사용한다.
export function SajuAnalyzingContainer() {
  const { bfcacheId } = useRouter();
  return <AnalysisAttempt key={bfcacheId} />;
}

function AnalysisAttempt() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [topicSlug] = useQueryState('topic', analyzingSearchParams.topic);
  const profile = useFlowDraft((draft) => draft.profile);
  const savedConcernCategory = useFlowDraft((draft) => draft.concernCategory);
  const concernCategory = savedConcernCategory ?? concernCategoryFromSlug(topicSlug);
  const [requestKey] = useState(() => readFlowDraft().requestKey ?? crypto.randomUUID());
  const submitted = useFlowDraft((draft) => draft.requestKey === requestKey && draft.submitted);
  const [timedOut, setTimedOut] = useState(false);
  const started = useRef(false);
  const {
    mutate,
    error: requestError,
    isPending,
  } = useRequestSajuAnalysis({
    mutation: {
      onSuccess: (response) => {
        if (readFlowDraft().requestKey === requestKey) updateFlowDraft({ submitted: true });
        queryClient.setQueryData(getGetSajuAnalysisQueryKey(requestKey), response);
      },
    },
  });

  const start = useCallback(() => {
    if (!profile || !concernCategory) return;
    started.current = true;
    setTimedOut(false);
    updateFlowDraft({ requestKey, concernCategory });
    mutate({ data: { ...profile, requestKey, concernCategory } });
  }, [concernCategory, mutate, profile, requestKey]);

  useEffect(() => {
    if (!submitted && !started.current) start();
  }, [submitted, start]);

  const { data, error, refetch } = useGetSajuAnalysis(requestKey, {
    query: {
      enabled: Boolean(submitted) && !isPending,
      refetchInterval: (query) =>
        !timedOut && query.state.data?.data?.status === 'PENDING' ? POLL_MS : false,
    },
  });
  const status = data?.data?.status;
  const completed = status === 'COMPLETED';

  useEffect(() => {
    if (!submitted || completed || status === 'FAILED' || timedOut) return;
    const timer = setTimeout(() => setTimedOut(true), MAX_WAIT_MS);
    return () => clearTimeout(timer);
  }, [submitted, completed, status, timedOut]);

  const name = profile?.name;
  const steps = analysisSteps(concernCategory, new Date().getFullYear() + 1);
  const progress = useAnalysisProgress(steps.length, completed);

  useEffect(() => {
    if (progress.finished && completed) router.replace('/saju/result');
  }, [completed, progress.finished, router]);

  if (!submitted && (!profile || !concernCategory)) {
    return (
      <StateMessage
        title="먼저 정보를 알려주세요"
        description="이름과 생년월일이 있어야 사주를 읽을 수 있어요."
        action={
          <Link href="/terms" className="text-body-md-strong text-accent-cyan underline">
            정보 입력하러 가기
          </Link>
        }
      />
    );
  }

  if (requestError) {
    return <Failure description={errorMessage(requestError)} action="다시 읽기" onAction={start} />;
  }
  if (status === 'FAILED' && !isPending) {
    return <Failure description="처음부터 다시 읽어 볼게요." action="다시 읽기" onAction={start} />;
  }
  if (error || timedOut) {
    return (
      <Failure
        title={timedOut ? '생각보다 오래 걸리고 있어요' : undefined}
        description={timedOut ? '잠시 후 다시 확인해 주세요.' : errorMessage(error)}
        action="다시 확인"
        onAction={() => {
          if (profile && concernCategory) start();
          else {
            setTimedOut(false);
            void refetch();
          }
        }}
      />
    );
  }

  return (
    <>
      <AnalyzingTitle>
        {name ? `${name}님의 돌을\n읽고 있어요` : '돌을\n읽고 있어요'}
      </AnalyzingTitle>
      <AnalyzingSteps steps={steps} completed={progress.completed} />
      <p aria-live="polite" className="sr-only">
        {progress.finished
          ? '분석이 끝났어요. 결과로 이동해요.'
          : `${steps[progress.completed]} 중`}
      </p>
    </>
  );
}

type FailureProps = { title?: string; description: string; action: string; onAction: () => void };

function Failure({ title = '돌을 읽지 못했어요', description, action, onAction }: FailureProps) {
  return (
    <StateMessage
      role="alert"
      title={title}
      description={description}
      action={<StateMessageButton onClick={onAction}>{action}</StateMessageButton>}
    />
  );
}
