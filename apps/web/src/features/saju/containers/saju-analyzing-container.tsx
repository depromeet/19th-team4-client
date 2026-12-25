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

import { ConfirmDialog } from '@/shared/components/confirm-dialog';
import { STATE_PRESETS, StateMessage, StateMessageButton } from '@/shared/components/state-message';
import { useOnlineStatus } from '@/shared/hooks/use-online-status';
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
  const online = useOnlineStatus();
  // 연결이 끊겼던 사실은 [다시 시도]를 누를 때까지 남긴다. (Figma 360:4234)
  const [offline, setOffline] = useState(false);
  if (!online && !offline) setOffline(true);
  // startedAt은 요청을 보낸 시각으로 시도를 구분한다(null이면 아직 보내지 않음). waitFrom은 20초 지연을 재는 시작 시각이다.
  const startedAt = useRef<number>(null);
  const waitFrom = useRef<number>(null);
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
    startedAt.current = waitFrom.current = Date.now();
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

  const { data, error, isFetching, refetch } = useGetSajuAnalysis(requestKey, {
    query: {
      enabled: Boolean(submitted) && !isPending,
      refetchInterval: (query) =>
        // 조회가 실패하면 다시 읽기를 누를 때까지 멈춘다.
        !timedOut && query.state.status !== 'error' && query.state.data?.data?.status === 'PENDING'
          ? POLL_MS
          : false,
    },
  });
  // 다시 요청하거나 조회하는 동안에는 지난 조회 오류를 보지 않는다.
  const queryError = isPending || isFetching ? null : error;
  const status = data?.data?.status;
  const completed = status === 'COMPLETED';
  // 같은 키로 다시 요청하면 접수 전까지는 지난 FAILED 캐시를 보지 않는다.
  const failed = Boolean(requestError) || (Boolean(submitted) && status === 'FAILED' && !isPending);

  const waiting =
    online &&
    !timedOut &&
    !failed &&
    !queryError &&
    (isPending || (Boolean(submitted) && !completed));
  useEffect(() => {
    if (!waiting) return;
    // 이미 보낸 요청을 이어서 기다리면(새로고침 등) 지금부터 잰다.
    waitFrom.current ??= Date.now();
    const remainMs = Math.max(0, MAX_WAIT_MS - (Date.now() - waitFrom.current));
    const timer = setTimeout(() => setTimedOut(true), remainMs);
    return () => clearTimeout(timer);
  }, [waiting]);

  const name = profile?.name;
  const steps = analysisSteps(concernCategory, new Date().getFullYear() + 1);
  const progress = useAnalysisProgress(steps.length, completed, failed);

  // 로딩이 끝나는 조건과 끝난 뒤의 이동. 결과 화면과의 연결은 아직 정해지지 않아 따로 바꿀 수 있게 둔다.
  const loadingDone = progress.finished && completed;
  useEffect(() => {
    if (loadingDone) router.replace('/saju/result');
  }, [loadingDone, router]);
  const backToInput = () => router.replace('/onboarding?step=birth-time');

  if (!submitted && (!profile || !concernCategory)) {
    return (
      <StateMessage
        title="먼저 정보를 알려주세요"
        description="이름과 생년월일이 있어야 사주를 읽을 수 있어요."
        action={
          <Link href="/onboarding" className="text-body-md-strong text-accent-normal underline">
            정보 입력하러 가기
          </Link>
        }
      />
    );
  }

  // 지연(조회 오류 포함)과 오프라인은 State View만 보여 준다.
  // [다시 시도]: 조회 오류면 다시 조회하고, 오프라인에서 멈췄던 요청은 이어서 기다리고, 그 밖에는 같은 키로 다시 보낸다.
  if (timedOut || offline || queryError) {
    return (
      <StateMessage
        role="alert"
        {...STATE_PRESETS[offline ? 'network' : 'timeout']}
        action={
          <StateMessageButton
            disabled={!online}
            onClick={() => {
              setOffline(false);
              if ((!isPending || !offline) && !queryError && profile && concernCategory)
                return start();
              waitFrom.current = Date.now();
              setTimedOut(false);
              if (!isPending) void refetch();
            }}
          >
            다시 시도
          </StateMessageButton>
        }
      />
    );
  }

  return (
    <>
      <AnalyzingTitle>
        {name ? `${name}님의 사주를\n읽고 있어요` : '사주를\n읽고 있어요'}
      </AnalyzingTitle>
      <AnalyzingSteps steps={steps} completed={progress.completed} failed={failed} />
      <p aria-live="polite" className="sr-only">
        {!failed &&
          (progress.finished
            ? '분석이 끝났어요. 결과로 이동해요.'
            : `${steps[progress.completed]} 중`)}
      </p>
      {/* Figma 06 A 분석 단계 실패: [확인]을 누르면 입력값을 그대로 둔 채 마지막 입력 화면으로 돌아간다. */}
      <ConfirmDialog
        alert
        open={failed}
        onClose={backToInput}
        title="분석에 실패했어요"
        description={'입력한 정보는 그대로 남아 있어요.\n잠시 후 다시 시도해주세요.'}
        confirmLabel="확인"
        onConfirm={backToInput}
        pending={false}
        error={null}
      />
    </>
  );
}
