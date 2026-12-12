'use client';

import { ApiError } from '@moun/api';
import {
  claimSajuAnalysis,
  getGetHomeQueryKey,
  getOnboardingStatus,
  createWish,
  useGetHome,
  useStackStone,
  useCreateWish,
  useGetTodayFortune,
  useGetTodayMission,
  type ApiResultHomeResponse,
} from '@moun/api/server';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useState } from 'react';

import { StoneScreen } from '@/features/stone/containers/stone-screen';
import { getBackendAccessToken } from '@/shared/apis/backend-auth';
import { StateMessage, StateMessageButton } from '@/shared/components/state-message';
import { useFlowDraft } from '@/shared/stores/flow-draft';

export function StoneContainer({ page = 'home' }: { page?: 'foundation' | 'home' | 'stacking' }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const previewCompleted = searchParams.get('stacked') === '1';
  const targetStoneId = searchParams.get('stone');
  const queryClient = useQueryClient();

  const stacking = useStackStone();
  const [stackSucceeded, setStackSucceeded] = useState(false);
  const creatingWish = useCreateWish();
  const draftWish = useFlowDraft((draft) => draft.wish);
  const draftName = useFlowDraft((draft) => draft.profile?.name);
  const requestKey = useFlowDraft((draft) => draft.requestKey);
  const tokenAvailable = Boolean(getBackendAccessToken());
  const shouldInitialize = page === 'foundation' && tokenAvailable;
  const initialization = useQuery({
    queryKey: ['foundation-initialization', requestKey, draftWish?.content],
    enabled: shouldInitialize,
    retry: false,
    queryFn: async () => {
      const onboarding = (await getOnboardingStatus()).data;
      if (
        !onboarding ||
        typeof onboarding.hasSajuProfile !== 'boolean' ||
        typeof onboarding.hasActiveWish !== 'boolean'
      ) {
        throw new Error('온보딩 상태를 확인하지 못했어요.');
      }
      if (!onboarding.hasSajuProfile && !requestKey) {
        throw new Error('저장된 사주 분석을 찾지 못했어요.');
      }
      if (
        !onboarding.hasActiveWish &&
        (!requestKey || !draftWish || draftWish.requestKey !== requestKey)
      ) {
        throw new Error('이 사주 분석에서 선택한 소원을 찾지 못했어요.');
      }
      if (!onboarding.hasSajuProfile && requestKey) await claimSajuAnalysis({ requestKey });
      if (!onboarding.hasActiveWish && draftWish) await createWish({ content: draftWish.content });
      return true;
    },
  });
  const ready = !shouldInitialize || initialization.isSuccess;
  const homeQuery = useGetHome({ query: { enabled: ready, retry: false } });
  const fortuneQuery = useGetTodayFortune({ query: { enabled: ready, retry: false } });
  const missionQuery = useGetTodayMission({
    query: { enabled: page === 'home' && Boolean(homeQuery.data?.data), retry: false },
  });

  if (shouldInitialize && initialization.isError) {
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
  if (shouldInitialize && !initialization.isSuccess) {
    return <StateMessage title="주춧돌을 만들고 있어요" />;
  }
  if (homeQuery.isPending)
    return page === 'home' ? (
      <StoneScreen page="home" homeState="pending" />
    ) : (
      <StateMessage title="돌탑을 불러오고 있어요" />
    );
  if (homeQuery.isError || !homeQuery.data?.data) {
    const unauthorized = homeQuery.error instanceof ApiError && homeQuery.error.status === 401;
    if (unauthorized) {
      return (
        <StateMessage
          role="alert"
          title={tokenAvailable ? '로그인이 만료됐어요' : '로그인이 필요해요'}
          description="다시 로그인한 뒤 이용해 주세요."
          action={
            <StateMessageButton onClick={() => router.push('/towers/new/notify')}>
              로그인으로 이동
            </StateMessageButton>
          }
        />
      );
    }
    const missingWish =
      homeQuery.error instanceof ApiError && homeQuery.error.code === 'WISH_NOT_FOUND';
    if (page === 'home' && !missingWish) {
      return (
        <StoneScreen page="home" homeState="error" onHomeRetry={() => void homeQuery.refetch()} />
      );
    }
    return (
      <StateMessage
        role="alert"
        title={missingWish && draftWish ? '소원을 돌에 새길까요?' : '돌탑을 불러오지 못했어요'}
        description={missingWish && draftWish ? draftWish.content : '잠시 후 다시 시도해주세요.'}
        action={
          <div className="flex flex-col items-center gap-4">
            {missingWish && draftWish ? (
              <StateMessageButton
                disabled={creatingWish.isPending}
                onClick={() => {
                  creatingWish.mutate(
                    { data: { content: draftWish.content } },
                    { onSuccess: () => void homeQuery.refetch() },
                  );
                }}
              >
                주춧돌 만들기
              </StateMessageButton>
            ) : (
              <StateMessageButton onClick={() => void homeQuery.refetch()}>
                다시 시도
              </StateMessageButton>
            )}
            {creatingWish.isError && (
              <p role="alert">주춧돌을 만들지 못했어요. 다시 시도해주세요.</p>
            )}
          </div>
        }
      />
    );
  }

  const pendingStone = homeQuery.data.data.receivedStones.find(
    (stone) => stone.type === 'MISSION' && stone.status === 'RECEIVED',
  );
  if (page === 'home' && pendingStone) {
    return <PendingStoneRedirect id={pendingStone.id} wishId={pendingStone.wishId} />;
  }

  if (
    page === 'stacking' &&
    !stackSucceeded &&
    !homeQuery.data.data.receivedStones.some(
      (stone) =>
        stone.type === 'MISSION' && (targetStoneId === null || String(stone.id) === targetStoneId),
    )
  ) {
    return (
      <StateMessage
        title="쌓을 돌이 없어요"
        action={
          <StateMessageButton onClick={() => router.replace('/home')}>
            돌탑으로 돌아가기
          </StateMessageButton>
        }
      />
    );
  }

  async function stackStone(id: number) {
    const response = await stacking.mutateAsync({ id });
    if (!response.data || response.data.status !== 'STACKED')
      throw new Error('돌을 쌓지 못했어요.');
    const stone = response.data;
    setStackSucceeded(true);
    queryClient.setQueryData<ApiResultHomeResponse>(getGetHomeQueryKey(), (current) => {
      if (!current?.data) return current;
      const previous = current.data;
      const exists = previous.stackedStones.some((item) => item.id === stone.id);
      return {
        ...current,
        data: {
          ...previous,
          receivedStones: previous.receivedStones.filter((item) => item.id !== stone.id),
          stackedStones: exists ? previous.stackedStones : [...previous.stackedStones, stone],
          stackedStoneCount: previous.stackedStoneCount + (exists ? 0 : 1),
        },
      };
    });
    void queryClient.invalidateQueries({ queryKey: getGetHomeQueryKey() });
  }

  return (
    <StoneScreen
      page={page}
      onFoundationPlaced={() => router.push('/home')}
      onMissionRequested={(id) => {
        if (id !== null) router.push(`/missions/${id}`);
      }}
      onStacked={() => router.replace('/home?stacked=1')}
      animateHeightInitially={page === 'home' && previewCompleted}
      targetStoneId={targetStoneId}
      previewName={draftName}
      home={homeQuery.data.data}
      fortune={fortuneQuery.data?.data?.headline}
      missionElement={
        missionQuery.data?.data?.id === homeQuery.data.data.dailyMission.id
          ? missionQuery.data.data.element
          : undefined
      }
      stackStone={stackStone}
      stackingPending={stacking.isPending}
    />
  );
}

function PendingStoneRedirect({ id, wishId }: { id: number; wishId: number }) {
  const router = useRouter();
  useEffect(() => {
    router.replace(`/towers/${wishId}/lift?stone=${id}`);
  }, [id, router, wishId]);
  return <StateMessage title="받은 돌을 준비하고 있어요" />;
}
