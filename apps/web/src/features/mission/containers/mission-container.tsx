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
import { Toast } from '@/shared/components/ui/toast';
import { useToast } from '@/shared/hooks/use-toast';

import { MissionDetail } from '../components/mission-detail';
import { RedrawGuide } from '../components/redraw-guide';
import { useRedrawGuide } from '../hooks/use-redraw-guide';
import { missionPath, requireMission, redrawNotice } from '../utils/mission';

type MissionContainerProps = { params: Promise<{ id: string }> };

export function MissionContainer({ params }: MissionContainerProps) {
  const { id: missionId } = use(params);
  const router = useRouter();
  const queryClient = useQueryClient();
  const { data: response, queryKey } = useGetTodayMissionSuspense();

  const [confirmingRedraw, setConfirmingRedraw] = useState(false);
  const { toast, showToast } = useToast();

  const redraw = useRedrawMission({
    mutation: {
      onSuccess: async (response) => {
        const next = response.data;
        if (!next) return;
        setConfirmingRedraw(false);
        await queryClient.cancelQueries({ queryKey });
        queryClient.setQueryData(queryKey, response);
        // 홈 카드도 새 개운법을 가리키게 한다. (홈 캐시가 남아 있으면 이전 미션으로 이동한다)
        const { id, missionDate, status, mission } = next;
        const dailyMission = {
          id,
          missionDate,
          status,
          name: mission.name,
          element: mission.element,
        };
        queryClient.setQueryData<ApiResultHomeResponse>(getGetHomeQueryKey(), (current) =>
          current?.data ? { ...current, data: { ...current.data, dailyMission } } : current,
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
  const mission = requireMission(response.data);
  const todayId = String(mission.id);
  const staleId = todayId !== missionId;
  useEffect(() => {
    if (staleId) router.replace(missionPath(todayId));
  }, [router, staleId, todayId]);

  const completed = mission.status === 'COMPLETED';
  const hasRedraws = mission.remainingRedraws > 0;
  const guide = useRedrawGuide(!staleId && !completed && hasRedraws);

  if (staleId) return null;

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
              // 다 쓴 뒤에도 눌리고, 언제 다시 생기는지 Toast 로 알린다.
              if (!hasRedraws)
                return showToast('다시 뽑기는 내일 오전 9시에 다시 생겨요', 'default');
              redraw.reset();
              setConfirmingRedraw(true);
            }}
            className="disabled:opacity-40"
          />
          <RedrawGuide open={guide.open} onClose={guide.close} />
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
