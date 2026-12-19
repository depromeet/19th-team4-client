'use client';

import { ApiError } from '@moun/api';
import {
  claimSajuAnalysis,
  createWish,
  getGetHomeQueryKey,
  getGetTodayMissionQueryOptions,
  getOnboardingStatus,
  stackStone,
  type StoneResponse,
} from '@moun/api/server';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useRef } from 'react';

import { FoundationScreen } from '@/features/stone/components/foundation-screen';
import { getBackendAccessToken, takeLoginOnboardingStatus } from '@/shared/apis/backend-auth';
import { StateMessage, StateMessageButton } from '@/shared/components/state-message';
import { useFlowDraft, type FlowDraft } from '@/shared/stores/flow-draft';

/**
 * 로그인 직후 사주를 계정에 연결하고 고른 소원으로 주춧돌을 받는다.
 * 아직 놓지 않은 주춧돌을 돌려주고, 이미 놓았거나 고른 소원 없이 기존 소원을 이어가면 null 이다.
 * 소원 생성은 같은 내용이면 기존 소원과 주춧돌을 돌려주므로, 새로고침해도 다시 보낼 수 있다.
 */
async function initialize(
  requestKey: string | undefined,
  wish: FlowDraft['wish'],
): Promise<StoneResponse | null> {
  const onboarding = takeLoginOnboardingStatus() ?? (await getOnboardingStatus()).data;
  if (!onboarding) throw new Error('온보딩 상태를 확인하지 못했어요.');
  if (!onboarding.hasSajuProfile && !requestKey) {
    throw new Error('저장된 사주 분석을 찾지 못했어요.');
  }
  const selectedWish = wish?.requestKey === requestKey ? wish : undefined;
  if (!onboarding.hasActiveWish && !selectedWish) {
    throw new Error('이 사주 분석에서 선택한 소원을 찾지 못했어요.');
  }
  if (!onboarding.hasSajuProfile && requestKey) await claimSajuAnalysis({ requestKey });
  if (!selectedWish) return null;

  const foundation = (await createWish({ content: selectedWish.content })).data?.foundationStone;
  if (!foundation) throw new Error('주춧돌을 확인하지 못했어요.');
  return foundation.status === 'RECEIVED' ? foundation : null;
}

export function FoundationContainer() {
  const router = useRouter();
  const draftWish = useFlowDraft((draft) => draft.wish);
  const draftName = useFlowDraft((draft) => draft.profile?.name);
  const requestKey = useFlowDraft((draft) => draft.requestKey);
  const tokenAvailable = Boolean(getBackendAccessToken());
  const initialization = useQuery({
    queryKey: ['foundation-initialization', requestKey, draftWish?.content],
    enabled: tokenAvailable,
    retry: false,
    staleTime: Infinity,
    gcTime: 0,
    queryFn: () => initialize(requestKey, draftWish),
  });
  const foundation = initialization.data;

  useEffect(() => {
    if (foundation === null) router.replace('/home');
  }, [foundation, router]);

  if (!tokenAvailable) {
    return (
      <StateMessage
        role="alert"
        title="로그인이 필요해요"
        description="다시 로그인한 뒤 이용해 주세요."
        action={
          <Link
            href="/towers/new/notify"
            className="text-body-md-strong text-accent-cyan underline"
          >
            로그인으로 이동
          </Link>
        }
      />
    );
  }
  // 이미 다른 소원을 빌고 있으면 서버가 새 소원을 거절한다. 기존 돌탑을 이어간다고 알린다.
  if (
    initialization.error instanceof ApiError &&
    initialization.error.code === 'WISH_ALREADY_EXISTS'
  ) {
    return (
      <StateMessage
        title="이미 빌고 있는 소원이 있어요"
        description={
          '새로 고른 소원은 저장하지 않았어요.\n지금 쌓고 있는 돌탑을 이어서 보여드릴게요.'
        }
        action={
          <StateMessageButton onClick={() => router.replace('/home')}>
            내 돌탑 보기
          </StateMessageButton>
        }
      />
    );
  }
  if (initialization.isError) {
    return (
      <StateMessage
        role="alert"
        title="주춧돌을 만들지 못했어요"
        description={
          initialization.error instanceof Error
            ? initialization.error.message
            : '사주 분석과 소원을 확인한 뒤 다시 시도해 주세요.'
        }
        action={
          <StateMessageButton onClick={() => void initialization.refetch()}>
            다시 시도
          </StateMessageButton>
        }
      />
    );
  }
  if (foundation === undefined) return <StateMessage title="주춧돌을 만들고 있어요" />;
  if (foundation === null) return <StateMessage title="돌탑으로 이동하고 있어요" />;
  return <FoundationStage stone={foundation} previewName={draftName} />;
}

function FoundationStage({ stone, previewName }: { stone: StoneResponse; previewName?: string }) {
  const router = useRouter();
  const queryClient = useQueryClient();
  // isPending 은 다시 그린 뒤에 반영되므로, 연속 클릭은 ref 로 바로 막는다.
  const placing = useRef(false);
  const stacking = useMutation({
    // 2xx 라도 쌓이지 않은 돌이면 실패로 본다.
    mutationFn: async () => {
      const { data } = await stackStone(stone.id);
      if (data?.status !== 'STACKED') throw new Error('주춧돌을 놓지 못했어요.');
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: getGetHomeQueryKey() });
      router.replace('/home');
    },
    onError: () => {
      placing.current = false;
    },
  });

  // 주춧돌을 보는 동안 오늘의 개운법 생성을 미리 시작해 홈 진입 대기를 줄인다.
  // 홈 응답은 돌을 쌓으면 바뀌므로 미리 받지 않는다.
  useEffect(() => {
    void queryClient.prefetchQuery(getGetTodayMissionQueryOptions());
  }, [queryClient]);

  return (
    <FoundationScreen
      previewName={previewName}
      element={stone.element}
      stackError={stacking.isError}
      // 홈으로 넘어가는 동안에도 버튼을 막아 둔다.
      stackingPending={stacking.isPending || stacking.isSuccess}
      onPlace={() => {
        if (placing.current) return;
        placing.current = true;
        stacking.mutate();
      }}
    />
  );
}
