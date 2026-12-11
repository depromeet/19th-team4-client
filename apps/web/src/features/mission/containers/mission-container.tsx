'use client';

import {
  ApiError,
  getGetMissionQueryKey,
  useGetMissionSuspense,
  useRerollMission,
} from '@moun/api';
import { useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { use, useState } from 'react';

import { errorMessage } from '@/shared/components/client-boundary';
import { ConfirmDialog } from '@/shared/components/confirm-dialog';
import { Button } from '@/shared/components/ui/button';
import { IconButton } from '@/shared/components/ui/icon-button';

import { MissionDetail } from '../components/mission-detail';
import { missionPath, rerollNotice } from '../utils/mission';

type MissionContainerProps = { params: Promise<{ id: string }> };

export function MissionContainer({ params }: MissionContainerProps) {
  const { id: missionId } = use(params);
  const router = useRouter();
  const queryClient = useQueryClient();
  const { data: mission } = useGetMissionSuspense(missionId);

  const [confirmingReroll, setConfirmingReroll] = useState(false);

  const missionKey = getGetMissionQueryKey(missionId);

  const reroll = useRerollMission({
    mutation: {
      onSuccess: (next) => {
        setConfirmingReroll(false);
        queryClient.setQueryData(getGetMissionQueryKey(next.id), next);
        queryClient.removeQueries({ queryKey: missionKey, exact: true });
        if (window.location.pathname === missionPath(missionId)) {
          router.replace(missionPath(next.id));
        }
      },
      // 이미 실천했거나 다 뽑았다면 화면을 최신 상태로 맞춘다.
      onError: (error) => {
        if (
          error instanceof ApiError &&
          (error.code === 'MISSION_COMPLETED' || error.code === 'REROLL_LIMIT_REACHED')
        ) {
          void queryClient.invalidateQueries({ queryKey: missionKey });
        }
      },
    },
  });

  const canReroll = mission.rerollsRemaining > 0 && !reroll.isPending;

  return (
    <>
      {!mission.completed && (
        <div className="absolute top-0 -right-1 flex h-14 items-center">
          <IconButton
            icon="reroll"
            aria-label="미션 다시 뽑기"
            disabled={!canReroll}
            aria-busy={reroll.isPending}
            onClick={() => {
              reroll.reset();
              setConfirmingReroll(true);
            }}
            className="disabled:opacity-40"
          />
        </div>
      )}

      <MissionDetail mission={mission} />

      <footer className="sticky bottom-0 -mx-6 mt-auto flex flex-col items-center gap-3 bg-linear-to-t from-common-black from-60% to-transparent px-6 pt-6 pb-2">
        {!mission.completed && (
          <p className="text-caption text-label-alternative">
            {rerollNotice(mission.rerollsRemaining)}
          </p>
        )}
        <Button
          disabled={mission.completed || reroll.isPending}
          onClick={() => router.push(`${missionPath(missionId)}/record`)}
        >
          {mission.completed ? '오늘의 실천을 마쳤어요' : '실천했어요'}
        </Button>
      </footer>

      <ConfirmDialog
        open={confirmingReroll}
        onClose={() => setConfirmingReroll(false)}
        title="개운법을 다시 뽑을까요?"
        description={'오늘 다시 뽑기는 1회만 가능해요.\n지금 개운법은 사라져요.'}
        confirmLabel="다시 뽑기"
        pending={reroll.isPending}
        error={reroll.error ? errorMessage(reroll.error) : null}
        onConfirm={() => reroll.mutate({ missionId: mission.id })}
      />
    </>
  );
}
