'use client';

import {
  ApiError,
  getGetMissionQueryKey,
  type Mission,
  useCreateMissionRecord,
  useGetMissionSuspense,
} from '@moun/api';
import { useQueryClient } from '@tanstack/react-query';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { use } from 'react';

import { errorMessage } from '@/shared/components/client-boundary';
import { StateMessage } from '@/shared/components/state-message';

import { RecordForm } from '../components/record-form';
import { missionPath } from '../utils/mission';

export function RecordContainer({ params }: { params: Promise<{ id: string }> }) {
  const { id: missionId } = use(params);
  const router = useRouter();
  const queryClient = useQueryClient();
  const { data: mission } = useGetMissionSuspense(missionId);
  const missionKey = getGetMissionQueryKey(missionId);

  const record = useCreateMissionRecord({
    mutation: {
      onSuccess: async ({ towerId, stoneId }) => {
        // 저장 중에 다른 화면으로 떠났으면 데려가지 않는다.
        if (window.location.pathname === `${missionPath(missionId)}/record`) {
          router.replace(
            `/towers/${encodeURIComponent(towerId)}/lift?stone=${encodeURIComponent(stoneId)}`,
          );
        }
        // 진행 중인 조회가 완료 상태를 되돌리지 않게 먼저 취소한다.
        await queryClient.cancelQueries({ queryKey: missionKey });
        queryClient.setQueryData<Mission>(missionKey, (current) =>
          current ? { ...current, completed: true } : current,
        );
      },
      onError: (error) => {
        if (error instanceof ApiError && error.code === 'MISSION_COMPLETED') {
          void queryClient.invalidateQueries({ queryKey: missionKey });
        }
      },
    },
  });

  if (mission.completed) {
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
      pending={record.isPending}
      savingMemo={record.isPending && record.variables.data.memo !== null}
      error={record.error ? errorMessage(record.error) : null}
      onSubmit={(memo) => record.mutate({ missionId: mission.id, data: { memo } })}
    />
  );
}
