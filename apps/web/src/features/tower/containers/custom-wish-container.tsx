'use client';

import { ApiError, useGetSajuWishSuggestions } from '@moun/api/server';
import { useRouter } from 'next/navigation';

import { updateFlowDraft, useFlowDraft, wishFor } from '@/shared/stores/flow-draft';

import { CustomWishForm } from '../components/custom-wish-form';
import { MissingReading } from '../components/missing-reading';
import { ReadingNotCompleted } from '../components/reading-not-completed';
import {
  notifyHref,
  type TowerSearchParams,
  useSajuRequestKey,
} from '../hooks/use-saju-request-key';

export function CustomWishContainer({ searchParams }: { searchParams: TowerSearchParams }) {
  const router = useRouter();
  const requestKey = useSajuRequestKey(searchParams);
  const wish = useFlowDraft((draft) => wishFor(draft, requestKey));
  const { data: response, error } = useGetSajuWishSuggestions(requestKey ?? '', {
    query: { enabled: Boolean(requestKey) },
  });

  if (!requestKey) return <MissingReading />;
  if (error instanceof ApiError && error.code === 'SAJU_ANALYSIS_NOT_COMPLETED') {
    return <ReadingNotCompleted />;
  }
  if (error) throw error;
  if (!response) return null;

  return (
    <CustomWishForm
      key={requestKey}
      defaultText={wish?.source === 'custom' ? wish.content : ''}
      examples={response.data?.more}
      onSubmit={(content) => {
        updateFlowDraft({ wish: { requestKey, content, source: 'custom' } });
        router.push(notifyHref(requestKey));
      }}
    />
  );
}
