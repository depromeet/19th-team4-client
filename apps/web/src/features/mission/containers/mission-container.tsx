'use client';

import {
  type ApiResultHomeResponse,
  getGetHomeQueryKey,
  useGetTodayMissionSuspense,
  useRedrawMission,
} from '@moun/api/server';
import { useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { use, useEffect } from 'react';

import { errorMessage } from '@/shared/components/client-boundary';
import { ConfirmDialog } from '@/shared/components/confirm-dialog';
import { Button } from '@/shared/components/ui/button';
import { IconButton } from '@/shared/components/ui/icon-button';
import { Toast } from '@/shared/components/ui/toast';
import { useOverlayState } from '@/shared/hooks/use-overlay-state';
import { useToast } from '@/shared/hooks/use-toast';

import { MissionDetail, MissionSkeleton } from '../components/mission-detail';
import { missionPath, requireMission, redrawNotice } from '../utils/mission';

type MissionContainerProps = { params: Promise<{ id: string }> };

export function MissionContainer({ params }: MissionContainerProps) {
  const { id: missionId } = use(params);
  const router = useRouter();
  const queryClient = useQueryClient();
  const { data: response, queryKey } = useGetTodayMissionSuspense();

  const mission = requireMission(response.data);
  const [confirmingRedraw, setConfirmingRedraw] = useOverlayState<true>('redraw');
  const { toast, showToast } = useToast();

  const redraw = useRedrawMission({
    mutation: {
      onSuccess: async (response) => {
        const next = response.data;
        if (!next) return;
        await queryClient.cancelQueries({ queryKey });
        queryClient.setQueryData(queryKey, response);
        // 홈에서 다시 열 때도 새 미션으로 이동해야 한다.
        queryClient.setQueryData<ApiResultHomeResponse>(getGetHomeQueryKey(), (current) =>
          current?.data ? { ...current, data: { ...current.data, dailyMission: next } } : current,
        );
      },
      onError: (error) => {
        if (error.code === 'MISSION_NOT_TODAY' || error.code === 'MISSION_REDRAW_NOT_ALLOWED') {
          void queryClient.invalidateQueries({ queryKey });
        }
      },
    },
  });

  // 확인창의 방문 기록을 먼저 닫은 뒤 미션 주소를 바꾼다.
  const todayId = String(mission.id);
  const staleId = todayId !== missionId;
  useEffect(() => {
    if (!staleId) return;
    if (confirmingRedraw) setConfirmingRedraw(null);
    else router.replace(missionPath(todayId));
  }, [router, staleId, todayId, confirmingRedraw, setConfirmingRedraw]);

  if (staleId) return <MissionSkeleton />;
  const completed = mission.status === 'COMPLETED';

  return (
    <>
      {!completed && (
        <div className="absolute top-0 right-0 flex h-14 items-center">
          <IconButton
            icon="reroll"
            aria-label="미션 다시 뽑기"
            disabled={redraw.isPending}
            aria-busy={redraw.isPending}
            onClick={() => {
              if (mission.remainingRedraws === 0)
                return showToast('다시 뽑기는 내일 오전 9시에 다시 생겨요', 'default');
              redraw.reset();
              setConfirmingRedraw(true);
            }}
            className="disabled:opacity-40"
          />
        </div>
      )}

      <MissionDetail mission={mission} />

      <footer className="sticky bottom-0 -mx-4 mt-auto flex flex-col gap-4 bg-linear-to-t from-background-normal from-60% to-transparent px-4 pt-6 pb-2">
        {!completed && (
          <div className="relative text-center text-caption text-label-alternative">
            {redrawNotice(mission.remainingRedraws)}
            {/* Toast 는 안내 문구를 덮고 CTA 위 20px 에 뜬다 (Figma 360:7961). */}
            {toast && (
              <div className="absolute inset-x-0 bottom-1 text-left">
                <Toast variant={toast.variant}>{toast.message}</Toast>
              </div>
            )}
          </div>
        )}
        <Button
          disabled={completed || redraw.isPending}
          onClick={() => router.push(`${missionPath(missionId)}/record`)}
        >
          {completed ? '오늘의 실천을 마쳤어요' : '실천했어요'}
        </Button>
      </footer>

      <ConfirmDialog
        open={!!confirmingRedraw}
        onClose={() => setConfirmingRedraw(null)}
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
