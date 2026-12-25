'use client';

import { isLivePublicSaju } from '@moun/api/server';
import { use } from 'react';

import { useFlowDraft } from '@/shared/stores/flow-draft';
import { isResourceId } from '@/shared/utils/text';

export type TowerSearchParams = Promise<Record<string, string | string[] | undefined>>;

/** 소원을 빌 사주 분석의 키. 데모 결과에서 오면 주소의 ?reading 을 먼저 쓴다. */
export function useSajuRequestKey(searchParams: TowerSearchParams) {
  const { reading } = use(searchParams);
  const requestKey = useFlowDraft(
    (draft) => (isLivePublicSaju ? undefined : reading) ?? draft.requestKey,
  );
  return isResourceId(requestKey) ? requestKey : null;
}
