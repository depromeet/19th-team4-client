'use client';

import {
  getGetSajuAnalysisQueryKey,
  useGetSajuAnalysis,
  useRequestSajuAnalysis,
} from '@moun/api/server';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useQueryState } from 'nuqs';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import { ConfirmDialog } from '@/shared/components/confirm-dialog';
import { STATE_PRESETS, StateMessage, StateMessageButton } from '@/shared/components/state-message';
import { useOnlineStatus } from '@/shared/hooks/use-online-status';
import { readFlowDraft, updateFlowDraft, useFlowDraft } from '@/shared/stores/flow-draft';

import { AnalyzingSteps } from '../components/analyzing-steps';
import { ANALYZING_TITLE, AnalyzingBody, LEAVE_MS } from '../components/analyzing-view';
import { PlainBackdrop } from '../components/plain-backdrop';
import { useBackdrop } from '../hooks/use-backdrop';
import { useAnalysisProgress } from '../hooks/use-analysis-progress';
import { analyzingSearchParams } from '../utils/search-params';
import { stonesQuery } from '../utils/stone-images';
import { analysisSteps, concernCategoryFromSlug } from '../utils/topic';
import { toResultView } from '../utils/result-view';
import { yearLabel } from '../utils/year-label';

const POLL_MS = 1_500;
/** 요청을 보낸 뒤 이 시간이 지나도 결과가 없으면 지연 상태로 바꾼다 (Figma 06 B 상태) */
const MAX_WAIT_MS = 20_000;
/** 분석하는 해. 서버가 2026년과 2027년으로 고정해 계산한다. */
const TARGET_YEAR = 2027;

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
  // startedAt은 시도 구분용, waitFrom은 대기 시간 계산용이다.
  const startedAt = useRef<number>(null);
  const waitFrom = useRef<number>(null);
  const {
    mutate,
    error: requestError,
    isPending,
  } = useRequestSajuAnalysis({
    mutation: {
      // 화면이 숨겨져도 응답을 받도록 훅에 등록한다.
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
    // 이전 조회의 FAILED 응답이 새 시도를 덮지 않게 한다.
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
  const steps = analysisSteps(concernCategory, yearLabel(TARGET_YEAR));
  const progress = useAnalysisProgress(steps.length, completed, failed);

  // 돌은 첫 화면부터 이어지므로 이미지까지 받은 뒤에 넘어간다.
  const result = completed ? data?.data?.result : undefined;
  const view = useMemo(() => result && toResultView(result), [result]);
  const { isPending: stonesPending } = useQuery({
    ...stonesQuery(view?.stones),
    enabled: Boolean(view),
  });
  const leaving = progress.finished && completed && !(view && stonesPending);
  const backdrop = useBackdrop();
  useEffect(() => {
    if (!leaving) return;
    // 글이 사라지는 동안 배경은 먼저 첫 화면의 돌빛으로 바뀐다.
    if (view) backdrop?.showIntro(view.tones.dayMaster);
    const timer = setTimeout(() => router.replace('/saju/result'), LEAVE_MS);
    return () => clearTimeout(timer);
  }, [backdrop, leaving, router, view]);
  const invalidBirthDate =
    requestError?.code === 'INVALID_INPUT' &&
    requestError.errors?.some(({ field }) => field === 'birthDate' || field === 'calendarType');
  const backToInput = () =>
    router.replace(
      invalidBirthDate ? '/onboarding?step=birth-date' : '/onboarding?step=birth-time',
    );

  if (!submitted && (!profile || !concernCategory)) {
    return (
      <PlainBackdrop>
        <StateMessage
          title="먼저 정보를 알려주세요"
          description="이름과 생년월일이 있어야 사주를 읽을 수 있어요."
          action={
            <Link href="/onboarding" className="text-body-md-strong text-accent-normal underline">
              정보 입력하러 가기
            </Link>
          }
        />
      </PlainBackdrop>
    );
  }

  const title = name ? `${name}님의 ${ANALYZING_TITLE}` : ANALYZING_TITLE;

  // 조회 실패는 재조회하고, 오프라인에서 멈춘 요청은 이어서 기다린다.
  if (timedOut || offline || queryError) {
    return (
      <AnalyzingBody title={title}>
        <StateMessage
          role="alert"
          className="flex-none pt-34.25 pb-10"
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
      </AnalyzingBody>
    );
  }

  return (
    <>
      <AnalyzingBody title={title} leaving={leaving}>
        <AnalyzingSteps steps={steps} completed={progress.completed} failed={failed} />
      </AnalyzingBody>
      <p aria-live="polite" className="sr-only">
        {!failed &&
          (progress.finished
            ? '분석이 끝났어요. 결과로 이동해요.'
            : `${steps[progress.completed]} 중`)}
      </p>

      <ConfirmDialog
        alert
        open={failed}
        onClose={backToInput}
        title={invalidBirthDate ? '입력 정보를 확인해 주세요' : '분석에 실패했어요'}
        description={
          invalidBirthDate
            ? '생년월일과 양력·음력 선택을 다시 확인해 주세요.'
            : '입력한 정보는 그대로 남아 있어요.\n잠시 후 다시 시도해주세요.'
        }
        confirmLabel="확인"
        onConfirm={backToInput}
        pending={false}
        error={null}
      />
    </>
  );
}
