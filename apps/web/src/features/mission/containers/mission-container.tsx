'use client';

import {
  ApiError,
  type ApiResultHomeResponse,
  getGetHomeQueryKey,
  useGetTodayMissionSuspense,
  useRedrawMission,
} from '@moun/api/server';
import { useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { use, useEffect, useState } from 'react';

import { errorMessage } from '@/shared/components/client-boundary';
import { ConfirmDialog } from '@/shared/components/confirm-dialog';
import { Button } from '@/shared/components/ui/button';
import { IconButton } from '@/shared/components/ui/icon-button';

import { MissionDetail } from '../components/mission-detail';
import { missionPath, requireMission, redrawNotice } from '../utils/mission';

type MissionContainerProps = { params: Promise<{ id: string }> };

export function MissionContainer({ params }: MissionContainerProps) {
  const { id: missionId } = use(params);
  const router = useRouter();
  const queryClient = useQueryClient();
  const { data: response, queryKey } = useGetTodayMissionSuspense();

  const [confirmingRedraw, setConfirmingRedraw] = useState(false);

  const redraw = useRedrawMission({
    mutation: {
      onSuccess: async (response) => {
        const next = response.data;
        if (!next) return;
        setConfirmingRedraw(false);
        await queryClient.cancelQueries({ queryKey });
        queryClient.setQueryData(queryKey, response);
        // 홈 카드도 새 개운법을 가리키게 한다. (홈 캐시가 남아 있으면 이전 미션으로 이동한다)
        queryClient.setQueryData<ApiResultHomeResponse>(getGetHomeQueryKey(), (current) =>
          current?.data ? { ...current, data: { ...current.data, dailyMission: next } } : current,
        );
      },
      // 이미 실천했거나 다 뽑았다면 화면을 최신 상태로 맞춘다.
      onError: (error) => {
        if (
          error instanceof ApiError &&
          (error.code === 'MISSION_NOT_TODAY' || error.code === 'MISSION_REDRAW_NOT_ALLOWED')
        ) {
          void queryClient.invalidateQueries({ queryKey });
        }
      },
    },
  });

  // 다시 뽑았거나 이전 미션 주소로 들어오면 오늘의 미션으로 바꿔 보여준다.
  const todayId = response.data ? String(response.data.id) : null;
  const staleId = todayId !== null && todayId !== missionId;
  useEffect(() => {
    if (staleId) router.replace(missionPath(todayId));
  }, [router, staleId, todayId]);

  if (staleId) return null;
  const mission = requireMission(response.data, missionId);
  const completed = mission.status === 'COMPLETED';
  const canRedraw = mission.remainingRedraws > 0 && !redraw.isPending;

  return (
    <>
      {!completed && (
        <div className="absolute top-0 -right-1 flex h-14 items-center">
          <IconButton
            icon="reroll"
            aria-label="미션 다시 뽑기"
            disabled={!canRedraw}
            aria-busy={redraw.isPending}
            onClick={() => {
              redraw.reset();
              setConfirmingRedraw(true);
            }}
            className="disabled:opacity-40"
          />
        </div>
      )}

      <MissionDetail mission={mission} />

      <footer className="sticky bottom-0 -mx-6 mt-auto flex flex-col items-center gap-3 bg-linear-to-t from-common-black from-60% to-transparent px-6 pt-6 pb-2">
        {!completed && (
          <p className="text-caption text-label-alternative">
            {redrawNotice(mission.remainingRedraws)}
          </p>
        )}
        <Button
          disabled={completed || redraw.isPending}
          onClick={() => router.push(`${missionPath(missionId)}/record`)}
        >
          {completed ? '오늘의 실천을 마쳤어요' : '실천했어요'}
        </Button>
      </footer>

      <ConfirmDialog
        open={confirmingRedraw}
        onClose={() => setConfirmingRedraw(false)}
        title="개운법을 다시 뽑을까요?"
        description={'오늘 다시 뽑기는 1회만 가능해요.\n지금 개운법은 사라져요.'}
        confirmLabel="다시 뽑기"
        pending={redraw.isPending}
        error={redraw.error ? errorMessage(redraw.error) : null}
        onConfirm={() => redraw.mutate({ id: mission.id })}
      />
    </>
  );
}
