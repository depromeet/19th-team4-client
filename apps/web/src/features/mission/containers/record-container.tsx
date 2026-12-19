'use client';

import { useGetTodayMissionSuspense } from '@moun/api/server';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { use, useEffect } from 'react';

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
  const mission = requireMission(response.data);

  const completeMission = useMissionCompletion();
  const { toast, showToast } = useToast();
  const showExpiredToast = (record?: string | null) =>
    showToast(
      record
        ? '날짜가 바뀌어 기록을 저장할 수 없어요.'
        : '날짜가 바뀌었어요. 오늘의 개운법을 확인해 주세요.',
      'error',
    );

  // 보존된 화면에 다시 진입하면 이전 제출 상태를 지운다.
  const resetCompletion = completeMission.reset;
  useEffect(() => {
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
        if (expired) return showExpiredToast(data.record);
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
            onError: (error) => {
              if (error.code === 'MISSION_NOT_TODAY') showExpiredToast(data.record);
              else showToast('미션 완료를 저장하지 못했어요. 다시 시도해주세요', 'error');
            },
          },
        );
      }}
    />
  );
}
