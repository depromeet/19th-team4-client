'use client';

import { ApiError } from '@moun/api';
import {
  getCompleteMissionMutationKey,
  getGetHomeQueryKey,
  useGetHome,
  useStackStone,
  useCreateWish,
  useGetTodayFortune,
  useGetTodayMission,
  type ApiResultHomeResponse,
} from '@moun/api/server';
import { useQueryClient } from '@tanstack/react-query';
import { animate, useReducedMotion } from 'motion/react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';

import { StoneScreen } from '@/features/stone/containers/stone-screen';
import { STATE_PRESETS, StateMessage, StateMessageButton } from '@/shared/components/state-message';
import { useMissionCompletion } from '@/shared/hooks/use-mission-completion';
import { useOnlineStatus } from '@/shared/hooks/use-online-status';
import { useToast } from '@/shared/hooks/use-toast';
import { useFlowDraft } from '@/shared/stores/flow-draft';

export function StoneContainer({ page = 'home' }: { page?: 'home' | 'stacking' }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const scroller = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();
  const targetStoneId = searchParams.get('stone');
  const queryClient = useQueryClient();

  const completion = useMissionCompletion();
  const { toast, showToast } = useToast();
  const stacking = useStackStone();
  const [stackSucceeded, setStackSucceeded] = useState(false);
  const creatingWish = useCreateWish();
  const draftWish = useFlowDraft((draft) => draft.wish);
  const online = useOnlineStatus();
  const homeQuery = useGetHome({ query: { retry: false, refetchOnReconnect: 'always' } });
  const stacked = page === 'home' && searchParams.get('stacked') === '1';
  const [restoringStack] = useState(stacked && homeQuery.isPending);
  const fortuneQuery = useGetTodayFortune({ query: { retry: false } });
  const fortune = {
    fortune: fortuneQuery.data?.data?.headline?.trim() || fortuneQuery.data?.data?.adviceTitle,
    fortuneDate: fortuneQuery.data?.data?.fortuneDate,
    fortunePending: fortuneQuery.isPending,
  };
  // 오늘 미션을 마쳤으면 잠긴 카드만 보여주므로 조회하지 않는다.
  const missionEnabled =
    page === 'home' && homeQuery.data?.data?.dailyMission.status === 'ASSIGNED';
  const missionQuery = useGetTodayMission({
    query: {
      enabled: missionEnabled,
      retry: false,
      refetchOnReconnect: 'always',
    },
  });

  const errorCode = homeQuery.error instanceof ApiError ? homeQuery.error.code : undefined;
  const missingWish = errorCode === 'WISH_NOT_FOUND';
  const pendingStone = homeQuery.data?.data?.receivedStones.find(
    (stone) =>
      stone.type === 'MISSION' &&
      stone.status === 'RECEIVED' &&
      (page === 'home' || targetStoneId === null || String(stone.id) === targetStoneId),
  );
  const lift =
    page === 'home' && pendingStone
      ? (`/towers/${pendingStone.wishId}/lift?stone=${pendingStone.id}` as const)
      : undefined;

  // 이동이 끝날 때까지 이미 그린 돌탑을 유지한다.
  useEffect(() => {
    if (page !== 'home') return;
    if (missingWish) router.replace('/onboarding');
    else if (lift) {
      const area = scroller.current;
      if (!area || reducedMotion || !completion.isSuccess) return router.replace(lift);
      // 카드가 사라지는 동안 스크롤을 복귀한 뒤 같은 위치에서 쌓기를 시작한다.
      const animation = animate(area.scrollTop, 0, {
        duration: area.scrollTop ? 0.42 : 0.2,
        ease: 'easeOut',
        onUpdate: (top) => {
          area.scrollTop = top;
        },
        onComplete: () => router.replace(lift),
      });
      return () => animation.stop();
    }
  }, [page, missingWish, lift, router, reducedMotion, completion.isSuccess]);

  if (homeQuery.isPending) return <StoneScreen page={page} homeState="pending" {...fortune} />;
  // 다시 불러오다 실패해도 받아 둔 돌탑은 그대로 보여준다.
  if (!homeQuery.data?.data || missingWish) {
    if (homeQuery.error instanceof ApiError && homeQuery.error.status === 401) {
      return (
        <StateMessage
          role="alert"
          title={
            homeQuery.error.code === 'MISSING_ACCESS_TOKEN'
              ? '로그인이 필요해요'
              : '로그인이 만료됐어요'
          }
          description="다시 로그인한 뒤 이용해 주세요."
          action={
            <StateMessageButton onClick={() => router.push('/')}>
              로그인으로 이동
            </StateMessageButton>
          }
        />
      );
    }
    if (page === 'home') {
      if (missingWish) return <StoneScreen page="home" homeState="pending" fortunePending />;
      return (
        <StoneScreen
          page="home"
          homeState="error"
          {...fortune}
          onRetry={() => void homeQuery.refetch()}
        />
      );
    }
    const message =
      missingWish && draftWish
        ? { title: '소원을 돌에 새길까요?', description: draftWish.content }
        : online
          ? { title: STATE_PRESETS.server.title }
          : STATE_PRESETS.network;
    return (
      <StateMessage
        role="alert"
        {...message}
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

  const { dailyMission } = homeQuery.data.data;
  if (page === 'stacking' && !stackSucceeded && !pendingStone) {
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

  // 미션 카드를 오류로 바꾸고 다시 시도할 조회. 미션이 사라졌으면 홈부터 다시 받는다.
  const failedQuery =
    errorCode === 'MISSION_NOT_FOUND'
      ? homeQuery
      : missionEnabled &&
          (missionQuery.isError || (missionQuery.isSuccess && !missionQuery.data.data))
        ? missionQuery
        : undefined;

  function completeMission() {
    if (queryClient.isMutating({ mutationKey: getCompleteMissionMutationKey() })) return;
    completion.mutate(
      { id: dailyMission.id, data: {} },
      {
        onError: (error) =>
          showToast(
            error.code === 'MISSION_NOT_TODAY'
              ? '날짜가 바뀌었어요. 오늘의 개운법을 확인해 주세요.'
              : '미션 완료를 저장하지 못했어요. 다시 시도해주세요',
            'error',
          ),
      },
    );
  }

  async function stackStone(id: number) {
    const response = await stacking.mutateAsync({ id });
    if (!response.data || response.data.id !== id || response.data.status !== 'STACKED')
      throw new Error('돌을 쌓지 못했어요.');
    const stone = response.data;
    await queryClient.cancelQueries({ queryKey: getGetHomeQueryKey() });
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
      key={stacked ? 'stacked' : page}
      page={page}
      onOpenMission={() => router.push(`/missions/${dailyMission.id}`)}
      missionPending={completion.isPending}
      scroller={scroller}
      leavingForLift={!!lift}
      missionError={completion.isError ? toast?.message : undefined}
      onCompleteMission={online && dailyMission.status === 'ASSIGNED' ? completeMission : undefined}
      onStacked={() => router.replace('/home?stacked=1')}
      animateHeightInitially={stacked && !restoringStack}
      receivedStoneId={pendingStone?.id}
      home={homeQuery.data.data}
      {...fortune}
      // 조회 중에는 배지 없는 카드를 그대로 둔다. (Figma 31 B 상태: 짧으면 스켈레톤을 생략한다)
      missionState={failedQuery && 'error'}
      onRetry={() => void failedQuery?.refetch()}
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
