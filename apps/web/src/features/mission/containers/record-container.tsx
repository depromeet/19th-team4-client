'use client';

import { useGetTodayMissionSuspense } from '@moun/api/server';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { use, useEffect, useRef } from 'react';

import { StateMessage } from '@/shared/components/state-message';
import { Toast } from '@/shared/components/ui/toast';
import { useMissionCompletion } from '@/shared/hooks/use-mission-completion';
import { useToast } from '@/shared/hooks/use-toast';

import { RecordForm } from '../components/record-form';
import { missionPath, requireMission } from '../utils/mission';

export function RecordContainer({ params }: { params: Promise<{ id: string }> }) {
  const { id: missionId } = use(params);
  const router = useRouter();
  const { data: response } = useGetTodayMissionSuspense();
  const mission = requireMission(response.data, missionId);

  // isPending 은 다시 그린 뒤에 반영되므로, 연속 클릭은 ref 로 바로 막는다.
  const submitting = useRef(false);
  const { toast, showToast } = useToast();
  const completeMission = useMissionCompletion();

  // 보존된 화면으로 다시 들어오면 지난 제출 결과를 지우고 현재 상태를 보여준다.
  const resetCompletion = completeMission.reset;
  useEffect(() => {
    submitting.current = false;
    resetCompletion();
  }, [resetCompletion]);

  // 완료 응답 뒤 돌 끌어 올리기로 넘어가는 동안에는 완료 안내 대신 제출 중인 폼을 그대로 둔다.
  const completing = completeMission.isPending || completeMission.isSuccess;
  if (mission.status === 'COMPLETED' && !completing) {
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
      toast={
        completeMission.isError && toast && <Toast variant={toast.variant}>{toast.message}</Toast>
      }
      onSubmit={(data) => {
        if (submitting.current) return;
        submitting.current = true;
        completeMission.mutate(
          { id: mission.id, data },
          {
            onSuccess: ({ data: stone }) => {
              if (!stone || window.location.pathname !== `${missionPath(missionId)}/record`) return;
              router.replace(
                stone.status === 'RECEIVED'
                  ? `/towers/${stone.wishId}/lift?stone=${stone.id}`
                  : '/home',
              );
            },
            onError: () => {
              submitting.current = false;
              showToast('미션 완료를 저장하지 못했어요. 다시 시도해주세요', 'error');
            },
          },
        );
      }}
    />
  );
}
