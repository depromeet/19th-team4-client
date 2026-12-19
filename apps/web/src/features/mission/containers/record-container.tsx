'use client';

import {
  ApiError,
  type ApiResultDailyMissionResponse,
  type ApiResultHomeResponse,
  getGetHomeQueryKey,
  useCompleteMission,
  useGetTodayMissionSuspense,
} from '@moun/api/server';
import { useQueryClient } from '@tanstack/react-query';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { use, useEffect, useRef } from 'react';

import { StateMessage } from '@/shared/components/state-message';
import { Toast } from '@/shared/components/ui/toast';
import { useToast } from '@/shared/hooks/use-toast';

import { RecordForm } from '../components/record-form';
import { missionPath } from '../utils/mission';

export function RecordContainer({ params }: { params: Promise<{ id: string }> }) {
  const { id: missionId } = use(params);
  const router = useRouter();
  const queryClient = useQueryClient();
  const { data: response, queryKey } = useGetTodayMissionSuspense();
  const homeKey = getGetHomeQueryKey();
  const mission = response.data;
  if (!mission) throw new ApiError(404, 'MISSION_NOT_FOUND', '미션을 찾을 수 없어요.');

  // 같은 렌더 안의 연속 제출도 막는다.
  const submitting = useRef(false);
  const { toast, showToast } = useToast();
  const showExpiredToast = (record?: string | null) =>
    showToast(
      record
        ? '날짜가 바뀌어 기록을 저장할 수 없어요.'
        : '날짜가 바뀌었어요. 오늘의 개운법을 확인해 주세요.',
      'error',
    );
  const completeMission = useCompleteMission({
    mutation: {
      onSuccess: async (response) => {
        const stone = response.data;
        if (!stone) return;
        // 진행 중인 조회가 완료 상태를 덮지 않게 한다.
        await Promise.all([
          queryClient.cancelQueries({ queryKey: homeKey }),
          queryClient.cancelQueries({ queryKey }),
        ]);
        queryClient.setQueryData<ApiResultHomeResponse>(homeKey, (current) => {
          const home = current?.data;
          if (
            !home ||
            home.wish.id !== stone.wishId ||
            String(home.dailyMission.id) !== missionId ||
            home.receivedStones.some((item) => item.id === stone.id)
          )
            return current;
          return {
            ...current,
            data: {
              ...home,
              dailyMission: { ...home.dailyMission, status: 'COMPLETED' },
              receivedStones: [...home.receivedStones, stone],
            },
          };
        });
        // 저장 중 나간 사용자를 다시 이동시키지 않는다.
        if (window.location.pathname === `${missionPath(missionId)}/record`) {
          router.replace(`/towers/${stone.wishId}/lift?stone=${stone.id}`);
        }
        queryClient.setQueryData<ApiResultDailyMissionResponse>(queryKey, (current) =>
          current?.data && String(current.data.id) === missionId
            ? { ...current, data: { ...current.data, status: 'COMPLETED' } }
            : current,
        );
        void queryClient.invalidateQueries({ queryKey: homeKey });
      },
      onError: (error, { data }) => {
        submitting.current = false;
        if (error.code === 'MISSION_NOT_TODAY') {
          showExpiredToast(data?.record);
          void queryClient.invalidateQueries({ queryKey: homeKey });
          void queryClient.invalidateQueries({ queryKey });
        } else {
          showToast('미션 완료를 저장하지 못했어요. 다시 시도해주세요', 'error');
        }
      },
    },
  });

  // Activity로 복귀하면 이전 제출 상태를 지운다.
  const resetCompletion = completeMission.reset;
  useEffect(() => {
    submitting.current = false;
    resetCompletion();
  }, [resetCompletion]);

  // 돌 쌓기로 이동할 때까지 제출 화면을 유지한다.
  const completing = completeMission.isPending || completeMission.isSuccess;
  const expired =
    String(mission.id) !== missionId || completeMission.error?.code === 'MISSION_NOT_TODAY';
  if (!expired && mission.status === 'COMPLETED' && !completing) {
    return (
      <StateMessage
        title="이미 오늘의 돌을 받았어요"
        action={
          <Link
            href={missionPath(missionId)}
            className="text-body-md-strong text-accent-normal underline"
          >
            미션으로 돌아가기
          </Link>
        }
      />
    );
  }

  return (
    <RecordForm
      pending={completing}
      savingRecord={completing && !!completeMission.variables?.data?.record}
      toast={!completing && toast && <Toast variant={toast.variant}>{toast.message}</Toast>}
      onSubmit={(data) => {
        if (submitting.current) return;
        if (expired) return showExpiredToast(data.record);
        submitting.current = true;
        completeMission.mutate({ id: mission.id, data });
      }}
    />
  );
}
