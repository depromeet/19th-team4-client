'use client';

import { isLivePublicSaju } from '@moun/api/server';
import { use } from 'react';

import { useFlowDraft } from '@/shared/stores/flow-draft';
import { isResourceId } from '@/shared/utils/text';

export type TowerSearchParams = Promise<Record<string, string | string[] | undefined>>;

export function useSajuRequestKey(searchParams: TowerSearchParams) {
  const { reading } = use(searchParams);
  const requestKey = useFlowDraft(
    (draft) => (isLivePublicSaju ? undefined : reading) ?? draft.requestKey,
  );
  return isResourceId(requestKey) ? requestKey : null;
}

export const demoReadingQuery = (requestKey: string | null): '' | `?reading=${string}` =>
  !isLivePublicSaju && requestKey?.startsWith('reading-')
    ? `?reading=${encodeURIComponent(requestKey)}`
    : '';

export const notifyHref = (requestKey: string) =>
  `/towers/new/notify${demoReadingQuery(requestKey)}` as const;

export const wishHref = (requestKey: string | null) =>
  `/towers/new/wish${demoReadingQuery(requestKey)}` as const;
