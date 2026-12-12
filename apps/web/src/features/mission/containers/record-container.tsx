'use client';

import {
  ApiError,
  type ApiResultDailyMissionResponse,
  getGetHomeQueryKey,
  useCompleteMission,
  useGetTodayMissionSuspense,
} from '@moun/api/server';
import { useQueryClient } from '@tanstack/react-query';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { use } from 'react';

import { errorMessage } from '@/shared/components/client-boundary';
import { StateMessage } from '@/shared/components/state-message';

import { RecordForm } from '../components/record-form';
import { missionPath, requireMission } from '../utils/mission';

export function RecordContainer({ params }: { params: Promise<{ id: string }> }) {
  const { id: missionId } = use(params);
  const router = useRouter();
  const queryClient = useQueryClient();
  const { data: response, queryKey } = useGetTodayMissionSuspense();
  const mission = requireMission(response.data, missionId);

  const completeMission = useCompleteMission({
    mutation: {
      onSuccess: async (response) => {
        const stone = response.data;
        if (!stone) return;
        // 저장 중에 다른 화면으로 떠났으면 데려가지 않는다.
        if (window.location.pathname === `${missionPath(missionId)}/record`) {
          router.replace(`/towers/${stone.wishId}/lift?stone=${stone.id}`);
        }
        // 진행 중인 조회가 완료 상태를 되돌리지 않게 먼저 취소한다.
        void queryClient.invalidateQueries({ queryKey: getGetHomeQueryKey() });
        await queryClient.cancelQueries({ queryKey });
        queryClient.setQueryData<ApiResultDailyMissionResponse>(queryKey, (current) =>
          current?.data?.id === mission.id
            ? { ...current, data: { ...current.data, status: 'COMPLETED' } }
            : current,
        );
      },
      onError: (error) => {
        if (error instanceof ApiError && error.code === 'MISSION_NOT_TODAY') {
          void queryClient.invalidateQueries({ queryKey });
        }
      },
    },
  });

  if (mission.status === 'COMPLETED') {
    return (
      <StateMessage
        title="이미 오늘의 돌을 받았어요"
        action={
          <Link
            href={missionPath(missionId)}
            className="text-body-md-strong text-accent-cyan underline"
          >
            미션으로 돌아가기
          </Link>
        }
      />
    );
  }

  return (
    <RecordForm
      pending={completeMission.isPending}
      savingRecord={completeMission.isPending && !!completeMission.variables.data?.record}
      error={completeMission.error ? errorMessage(completeMission.error) : null}
      onSubmit={(data) => completeMission.mutate({ id: mission.id, data })}
    />
  );
}
