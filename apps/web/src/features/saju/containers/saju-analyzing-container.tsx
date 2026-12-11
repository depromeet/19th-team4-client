'use client';

import { createSajuReading, type CreateSajuReadingRequest, useGetSajuReading } from '@moun/api';
import { useMutation } from '@tanstack/react-query';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useQueryStates } from 'nuqs';
import { useCallback, useEffect, useRef, useState } from 'react';

import { errorMessage } from '@/shared/components/client-boundary';
import { StateMessage, StateMessageButton } from '@/shared/components/state-message';
import { updateFlowDraft, useFlowDraft } from '@/shared/stores/flow-draft';

import { AnalyzingSteps } from '../components/analyzing-steps';
import { AnalyzingTitle } from '../components/analyzing-view';
import { useAnalysisProgress } from '../hooks/use-analysis-progress';
import { analyzingSearchParams } from '../utils/search-params';
import { analysisSteps, topicFromSlug } from '../utils/topic';

const POLL_MS = 1_000;
const MAX_WAIT_MS = 30_000;

/** 가장 최근에 시작한 분석 시도. 이전 시도의 늦은 응답은 초안에 쓰지 않는다. */
let latestAttempt = 0;

// Activity가 보존한 시도는 뒤로/앞으로 갈 때만 이어서 사용한다.
export function SajuAnalyzingContainer() {
  const { bfcacheId } = useRouter();
  const [restarts, setRestarts] = useState(0);
  return (
    <AnalysisAttempt key={`${bfcacheId}-${restarts}`} onRestart={() => setRestarts((n) => n + 1)} />
  );
}

function AnalysisAttempt({ onRestart }: { onRestart: () => void }) {
  const router = useRouter();
  const [{ topic: topicSlug, reading }, setParams] = useQueryStates(analyzingSearchParams, {
    history: 'replace',
  });
  const profile = useFlowDraft((draft) => draft.profile);
  const [createdReadingId, setCreatedReadingId] = useState<string>();
  const started = useRef(false);

  const { mutate: createReading, error: createError } = useMutation({
    mutationFn: async (data: CreateSajuReadingRequest) => {
      const attempt = ++latestAttempt;
      const created = await createSajuReading(data);
      setCreatedReadingId(created.id);
      if (attempt === latestAttempt) updateFlowDraft({ readingId: created.id });
      return created;
    },
  });
  const start = useCallback(() => {
    if (!profile) return;
    started.current = true;
    updateFlowDraft({ readingId: undefined });
    createReading({ ...profile, topic: topicFromSlug(topicSlug) });
  }, [createReading, profile, topicSlug]);

  useEffect(() => {
    if (!reading && !started.current) start();
  }, [reading, start]);

  // 다른 시도가 바꿀 수 있는 공용 초안 대신, 이 시도의 ID로만 URL을 갱신한다.
  useEffect(() => {
    if (!reading && createdReadingId) void setParams({ reading: createdReadingId });
  }, [createdReadingId, reading, setParams]);

  const [timedOut, setTimedOut] = useState(false);
  const { data, error, refetch } = useGetSajuReading(reading ?? '', {
    query: {
      enabled: Boolean(reading),
      refetchInterval: (query) =>
        !timedOut && query.state.data?.status === 'ANALYZING' ? POLL_MS : false,
    },
  });
  const status = data?.status;
  const completed = status === 'COMPLETED';

  useEffect(() => {
    if (!reading || completed || status === 'FAILED' || timedOut) return;
    const timer = setTimeout(() => setTimedOut(true), MAX_WAIT_MS);
    return () => clearTimeout(timer);
  }, [completed, reading, status, timedOut]);

  const topic = data ? data.topic : topicFromSlug(topicSlug);
  const name = data?.name ?? (!reading || reading === createdReadingId ? profile?.name : null);
  const steps = analysisSteps(topic, new Date().getFullYear() + 1);
  const progress = useAnalysisProgress(steps.length, completed);

  useEffect(() => {
    if (progress.finished && completed && data)
      router.replace(`/saju/${encodeURIComponent(data.id)}`);
  }, [completed, data, progress.finished, router]);

  if (!profile && !reading) {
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

  if (createError) {
    return <Failure description={errorMessage(createError)} action="다시 읽기" onAction={start} />;
  }
  if (status === 'FAILED') {
    return (
      <Failure
        description="처음부터 다시 읽어 볼게요."
        action="다시 읽기"
        onAction={() => {
          void setParams({ reading: null });
          onRestart();
        }}
      />
    );
  }
  if (error) {
    return (
      <Failure
        description={errorMessage(error)}
        action="다시 확인"
        onAction={() => void refetch()}
      />
    );
  }
  if (timedOut) {
    return (
      <Failure
        title="생각보다 오래 걸리고 있어요"
        description="잠시 후 다시 확인해 주세요."
        action="다시 확인"
        onAction={() => {
          setTimedOut(false);
          void refetch();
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
