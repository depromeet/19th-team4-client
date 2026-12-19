'use client';

import {
  getGetHomeQueryKey,
  useGetHome,
  useStackStone,
  useCreateWish,
  useGetTodayFortune,
  useGetTodayMission,
  type ApiResultHomeResponse,
} from '@moun/api/server';
import { useQueryClient } from '@tanstack/react-query';
import { useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useState } from 'react';

import { STATE_PRESETS, StateMessage, StateMessageButton } from '@/shared/components/state-message';
import { useOnlineStatus } from '@/shared/hooks/use-online-status';
import { useFlowDraft } from '@/shared/stores/flow-draft';

import { StoneScreen } from './stone-screen';

export function StoneContainer({ page = 'home' }: { page?: 'home' | 'stacking' }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const isHome = page === 'home';
  const justStacked = searchParams.get('stacked') === '1';
  const targetStoneId = isHome ? null : searchParams.get('stone');
  const queryClient = useQueryClient();

  const stacking = useStackStone();
  const [stackSucceeded, setStackSucceeded] = useState(false);
  const creatingWish = useCreateWish();
  const draftWish = useFlowDraft((draft) => draft.wish);
  const online = useOnlineStatus();
  const homeQuery = useGetHome({ query: { retry: false, refetchOnReconnect: 'always' } });
  const home = homeQuery.data?.data;
  const fortuneQuery = useGetTodayFortune({ query: { retry: false } });
  const todayFortune = fortuneQuery.data?.data;
  const fortune = {
    fortune: todayFortune?.headline,
    fortuneDate: todayFortune?.fortuneDate,
    fortunePending: fortuneQuery.isPending,
  };
  const missionEnabled = isHome && home?.dailyMission.status === 'ASSIGNED';
  const missionQuery = useGetTodayMission({
    query: {
      enabled: missionEnabled,
      retry: false,
      refetchOnReconnect: 'always',
    },
  });

  const mission = missionQuery.data?.data;
  const errorCode = homeQuery.error?.code;
  if (homeQuery.isPending) return <StoneScreen page={page} homeState="pending" {...fortune} />;
  const missingWish = errorCode === 'WISH_NOT_FOUND';
  // 다시 불러오다 실패해도 받아 둔 돌탑은 그대로 보여준다.
  if (!home || missingWish) {
    if (homeQuery.error?.status === 401) {
      return (
        <StateMessage
          role="alert"
          title={errorCode === 'MISSING_ACCESS_TOKEN' ? '로그인이 필요해요' : '로그인이 만료됐어요'}
          description="다시 로그인한 뒤 이용해 주세요."
          action={
            <StateMessageButton onClick={() => router.push('/')}>
              로그인으로 이동
            </StateMessageButton>
          }
        />
      );
    }
    if (isHome) {
      if (missingWish) return <HomeRedirect href="/onboarding" />;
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

  if (isHome && searchParams.get('existing') === '1') {
    return (
      <StateMessage
        title="이미 쌓고 있는 돌탑이 있어요"
        description={
          draftWish && draftWish.content !== home.wish.content
            ? '방금 고른 소원은 저장되지 않았어요. 기존 소원으로 이어갈게요.'
            : '기존 소원으로 이어갈게요.'
        }
        action={
          <StateMessageButton onClick={() => router.replace('/home')}>
            내 돌탑 보기
          </StateMessageButton>
        }
      />
    );
  }

  const pendingStone = home.receivedStones.find(
    (stone) =>
      stone.type === 'MISSION' &&
      stone.status === 'RECEIVED' &&
      (targetStoneId === null || String(stone.id) === targetStoneId),
  );
  const lift =
    isHome && pendingStone
      ? (`/towers/${pendingStone.wishId}/lift?stone=${pendingStone.id}` as const)
      : undefined;
  if (lift && searchParams.get('later') !== '1') {
    return <HomeRedirect href={lift} />;
  }

  if (!isHome && !stackSucceeded && !pendingStone) {
    // 기록 직후에는 재조회가 끝나야 빈 상태를 확정할 수 있다.
    if (homeQuery.isFetching)
      return <StoneScreen page="stacking" homeState="pending" {...fortune} />;
    if (homeQuery.isError)
      return (
        <StateMessage
          role="alert"
          {...STATE_PRESETS.server}
          action={
            <StateMessageButton onClick={() => void homeQuery.refetch()}>
              다시 시도
            </StateMessageButton>
          }
        />
      );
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

  // 미션이 사라졌다면 홈부터 다시 받는다.
  const failedQuery =
    errorCode === 'MISSION_NOT_FOUND'
      ? homeQuery
      : missionEnabled && (missionQuery.isError || (missionQuery.isSuccess && !mission))
        ? missionQuery
        : undefined;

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
      resumeHref={lift}
      onMissionRequested={(id) => {
        if (id !== null) router.push(`/missions/${id}`);
      }}
      onStacked={() => router.replace('/home?stacked=1')}
      animateHeightInitially={isHome && justStacked}
      receivedStoneId={pendingStone?.id}
      home={home}
      {...fortune}
      missionState={failedQuery && 'error'}
      onRetry={() => void failedQuery?.refetch()}
      missionElement={mission?.id === home.dailyMission.id ? mission.element : undefined}
      stackStone={stackStone}
      stackingPending={stacking.isPending}
    />
  );
}

function HomeRedirect({
  href,
}: {
  href: '/onboarding' | `/towers/${number}/lift?stone=${number}`;
}) {
  const router = useRouter();
  useEffect(() => {
    router.replace(href);
  }, [href, router]);
  return <StoneScreen page="home" homeState="pending" fortunePending />;
}
