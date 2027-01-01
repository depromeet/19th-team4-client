'use client';

import { use } from 'react';

import { isApiMockingEnabled } from '@/shared/apis/mocking';
import { useFlowDraft } from '@/shared/stores/flow-draft';
import { isResourceId } from '@/shared/utils/text';

export type TowerSearchParams = Promise<Record<string, string | string[] | undefined>>;

export function useSajuRequestKey(searchParams: TowerSearchParams) {
  const { reading } = use(searchParams);
  const requestKey = useFlowDraft(
    (draft) => (isApiMockingEnabled ? reading : undefined) ?? draft.requestKey,
  );
  return isResourceId(requestKey) ? requestKey : null;
}

export const demoReadingQuery = (requestKey: string | null): '' | `?reading=${string}` =>
  isApiMockingEnabled && requestKey?.startsWith('reading-')
    ? `?reading=${encodeURIComponent(requestKey)}`
    : '';

export const notifyHref = (requestKey: string) =>
  `/towers/new/notify${demoReadingQuery(requestKey)}` as const;

export const wishHref = (requestKey: string | null) =>
  `/towers/new/wish${demoReadingQuery(requestKey)}` as const;
