'use client';

import { use } from 'react';

import { useFlowDraft } from '@/shared/stores/flow-draft';
import { isResourceId } from '@/shared/utils/text';

export type TowerSearchParams = Promise<Record<string, string | string[] | undefined>>;

export function useReadingId(searchParams: TowerSearchParams) {
  const { reading } = use(searchParams);
  const readingId = useFlowDraft((draft) => reading ?? draft.readingId);
  return isResourceId(readingId) ? readingId : null;
}

export const notifyHref = (readingId: string) =>
  `/towers/new/notify?reading=${encodeURIComponent(readingId)}` as const;

export function wishHref(readingId: string | null) {
  return readingId
    ? (`/towers/new/wish?reading=${encodeURIComponent(readingId)}` as const)
    : ('/towers/new/wish' as const);
}
