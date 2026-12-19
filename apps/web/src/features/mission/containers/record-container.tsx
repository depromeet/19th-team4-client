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
import { use, useEffect, useRef } from 'react';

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

  // isPending 은 다시 그린 뒤에 반영되므로, 연속 클릭은 ref 로 바로 막는다.
  const submitting = useRef(false);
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
        submitting.current = false;
        if (error instanceof ApiError && error.code === 'MISSION_NOT_TODAY') {
          void queryClient.invalidateQueries({ queryKey });
        }
      },
    },
  });

  // 보존된 화면으로 다시 들어오면 지난 제출 결과를 지우고 현재 상태를 보여준다.
  const resetCompletion = completeMission.reset;
  useEffect(() => {
    submitting.current = false;
    resetCompletion();
  }, [resetCompletion]);

  // 완료 응답 뒤 돌 끌어 올리기로 넘어가는 동안에는 완료 안내 대신 제출 중인 폼을 그대로 둔다.
  const completing = completeMission.isPending || completeMission.isSuccess;
  if (mission.status === 'COMPLETED' && !completeMission.isSuccess) {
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
      error={completeMission.error ? errorMessage(completeMission.error) : null}
      onSubmit={(data) => {
        if (submitting.current) return;
        submitting.current = true;
        completeMission.mutate({ id: mission.id, data });
      }}
    />
  );
}
