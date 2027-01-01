import {
  type ApiResultDailyMissionResponse,
  type ApiResultHomeResponse,
  getCompleteMissionMutationKey,
  getGetHomeQueryKey,
  getGetTodayMissionQueryKey,
  useCompleteMission,
} from '@moun/api/server';
import { useQueryClient } from '@tanstack/react-query';

export function useMissionCompletion() {
  const client = useQueryClient();
  const homeKey = getGetHomeQueryKey();
  const missionKey = getGetTodayMissionQueryKey();

  const completion = useCompleteMission({
    mutation: {
      onSuccess: async ({ data: stone }, { id }) => {
        if (
          !stone ||
          stone.type !== 'MISSION' ||
          (stone.dailyMissionId != null && stone.dailyMissionId !== id)
        )
          throw new Error('완료한 미션의 행운돌을 확인할 수 없어요.');

        // 진행 중인 조회가 완료 응답을 덮어쓰지 않게 한다.
        await Promise.all([
          client.cancelQueries({ queryKey: homeKey }),
          client.cancelQueries({ queryKey: missionKey }),
        ]);
        client.setQueryData<ApiResultDailyMissionResponse>(missionKey, (current) =>
          current?.data?.id === id
            ? { ...current, data: { ...current.data, status: 'COMPLETED' } }
            : current,
        );
        client.setQueryData<ApiResultHomeResponse>(homeKey, (current) => {
          const home = current?.data;
          if (!home || home.dailyMission.id !== id || home.wish.id !== stone.wishId) return current;
          const receivedStones = home.receivedStones.filter((item) => item.id !== stone.id);
          if (stone.status === 'RECEIVED') receivedStones.push(stone);
          return {
            ...current,
            data: {
              ...home,
              dailyMission: { ...home.dailyMission, status: 'COMPLETED' },
              receivedStones,
            },
          };
        });
        void client.invalidateQueries({ queryKey: homeKey });
      },
      onError: (error) => {
        if (error.code === 'MISSION_NOT_TODAY' || error.code === 'MISSION_NOT_FOUND') {
          void client.invalidateQueries({ queryKey: homeKey });
          void client.invalidateQueries({ queryKey: missionKey });
        }
      },
    },
  });

  // isPending이 렌더에 반영되기 전에도 연속 제출을 막는다.
  const mutate: typeof completion.mutate = (variables, options) => {
    if (client.isMutating({ mutationKey: getCompleteMissionMutationKey() })) return;
    completion.mutate(variables, options);
  };
  return { ...completion, mutate };
}
