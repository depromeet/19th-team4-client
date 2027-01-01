import {
  editMySajuAnalysis,
  getGetMySajuAnalysisQueryOptions,
  type SajuAnalysisRequestConcernCategory,
} from '@moun/api/server';
import { type QueryClient, useMutation, useQueryClient } from '@tanstack/react-query';
import { useRef } from 'react';

import { concernCategoryFromTiming } from '@/shared/utils/concern';

import type { SajuProfile } from '../utils/saju-edit';

const POLL_MS = 1_500;
const MAX_WAIT_MS = 20_000;

/** 수정 API 는 고민 분야를 꼭 받는다. 따로 묻지 않고 지금 풀이의 분야를 그대로 쓴다. */
async function currentConcern(
  queryClient: QueryClient,
): Promise<SajuAnalysisRequestConcernCategory> {
  const { data } = await queryClient.fetchQuery(getGetMySajuAnalysisQueryOptions());
  const concern = concernCategoryFromTiming(data?.result?.cards?.concern.timing?.label);
  if (!concern) throw new Error('지금 풀이의 고민 분야를 찾지 못했어요.');
  return concern;
}

/** 사주 정보를 바꾸고 새 풀이가 끝날 때까지 기다린다. */
export function useSaveSaju() {
  const queryClient = useQueryClient();
  // 같은 내용을 다시 저장하면 같은 키를 보내, 진행 중인 분석을 이어서 기다리거나 실패한 분석을 재시도한다.
  const attempt = useRef<{ content: string; requestKey: string }>(undefined);

  return useMutation({
    // 오프라인이면 멈춰 두지 않고 바로 실패로 알린다.
    networkMode: 'always',
    mutationFn: async (profile: SajuProfile) => {
      const content = JSON.stringify(profile);
      if (attempt.current?.content !== content) {
        attempt.current = { content, requestKey: crypto.randomUUID() };
      }
      const { requestKey } = attempt.current;
      const concernCategory = await currentConcern(queryClient);
      const deadline = Date.now() + MAX_WAIT_MS;
      for (;;) {
        const { data } = await editMySajuAnalysis({ ...profile, concernCategory, requestKey });
        if (data?.status === 'COMPLETED') return;
        if (data?.status !== 'PENDING' || Date.now() >= deadline) {
          throw new Error('새 풀이를 만들지 못했어요.');
        }
        await new Promise((resolve) => setTimeout(resolve, POLL_MS));
      }
    },
    // 이름과 사주는 여러 화면에 쓰이므로 모두 다시 읽게 하고, 보이는 정보는 새로 받은 뒤 끝낸다.
    onSuccess: () => queryClient.invalidateQueries(),
  });
}
