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
import { analyzingSearchParams } from '../utils/search-params';
import { analysisSteps, concernCategoryFromSlug } from '../utils/topic';

const POLL_MS = 1_500;
/** 요청을 보낸 뒤 이 시간이 지나도 결과가 없으면 지연 상태로 바꾼다 (Figma 06 B 상태) */
const MAX_WAIT_MS = 20_000;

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
  /** 이번 시도의 요청 시각. 20초 지연은 여기서부터 재고, null이면 아직 보내지 않은 것이다. */
  const startedAt = useRef<number>(null);
  const {
    mutate,
    error: requestError,
    isPending,
  } = useRequestSajuAnalysis({
    mutation: {
      // 화면이 Activity 로 숨겨져 있어도 응답을 받도록 훅 옵션에 두고, 지난 시도의 늦은 응답은 버린다.
      onMutate: () => startedAt.current,
      onSuccess: (response, _variables, attemptStartedAt) => {
        if (attemptStartedAt !== startedAt.current) return;
        if (readFlowDraft().requestKey === requestKey) updateFlowDraft({ submitted: true });
        queryClient.setQueryData(getGetSajuAnalysisQueryKey(requestKey), response);
      },
    },
  });

  const start = useCallback(() => {
    if (!profile || !concernCategory) return;
    startedAt.current = Date.now();
    setTimedOut(false);
    // 지난 시도의 조회가 늦게 FAILED 를 돌려주면 새 시도까지 실패로 보이므로 먼저 끊는다.
    void queryClient.cancelQueries({
      queryKey: getGetSajuAnalysisQueryKey(requestKey),
      exact: true,
    });
    updateFlowDraft({ requestKey, concernCategory });
    mutate({ data: { ...profile, requestKey, concernCategory } });
  }, [concernCategory, mutate, profile, queryClient, requestKey]);

  useEffect(() => {
    if (!submitted && startedAt.current === null) start();
  }, [submitted, start]);

  const { data, error, refetch } = useGetSajuAnalysis(requestKey, {
    query: {
      enabled: Boolean(submitted) && !isPending,
      refetchInterval: (query) =>
        // 조회가 실패하면 다시 읽기를 누를 때까지 멈춘다.
        !timedOut && query.state.status !== 'error' && query.state.data?.data?.status === 'PENDING'
          ? POLL_MS
          : false,
    },
  });
  // 다시 요청하는 동안에는 지난 조회 오류를 보지 않는다.
  const queryError = isPending ? null : error;
  const status = data?.data?.status;
  const completed = status === 'COMPLETED';

  const waiting =
    !timedOut &&
    !requestError &&
    !queryError &&
    (isPending || (Boolean(submitted) && !completed && status !== 'FAILED'));
  useEffect(() => {
    if (!waiting) return;
    // 이미 보낸 요청을 이어서 기다리면(새로고침 등) 지금부터 잰다.
    startedAt.current ??= Date.now();
    const remainMs = Math.max(0, MAX_WAIT_MS - (Date.now() - startedAt.current));
    const timer = setTimeout(() => setTimedOut(true), remainMs);
    return () => clearTimeout(timer);
  }, [waiting]);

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
          <Link href="/terms" className="text-body-md-strong text-accent-normal underline">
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
  if (queryError || timedOut) {
    return (
      <Failure
        title={timedOut ? '생각보다 오래 걸리고 있어요' : undefined}
        description={timedOut ? '잠시 후 다시 확인해 주세요.' : errorMessage(queryError)}
        action="다시 확인"
        onAction={() => {
          if (profile && concernCategory) start();
          else {
            startedAt.current = Date.now();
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
