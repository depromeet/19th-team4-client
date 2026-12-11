'use client';

import { useGetSajuReadingSuspense, useListWishSuggestions } from '@moun/api';
import { useRouter } from 'next/navigation';

import { updateFlowDraft, useFlowDraft, wishFor } from '@/shared/stores/flow-draft';

import { CustomWishForm } from '../components/custom-wish-form';
import { MissingReading } from '../components/missing-reading';
import { ReadingNotCompleted } from '../components/reading-not-completed';
import { notifyHref, type TowerSearchParams, useReadingId } from '../hooks/use-reading-id';

export function CustomWishContainer({ searchParams }: { searchParams: TowerSearchParams }) {
  const readingId = useReadingId(searchParams);
  if (!readingId) return <MissingReading />;
  return <CustomWish readingId={readingId} />;
}

function CustomWish({ readingId }: { readingId: string }) {
  const router = useRouter();
  const { data: reading } = useGetSajuReadingSuspense(readingId);
  const { data: suggestions } = useListWishSuggestions(readingId, {
    query: { enabled: reading.status === 'COMPLETED' },
  });
  const wish = useFlowDraft((draft) => wishFor(draft, readingId));
  if (reading.status !== 'COMPLETED') return <ReadingNotCompleted />;

  return (
    <CustomWishForm
      key={readingId}
      defaultText={wish && !wish.suggestionId ? wish.text : ''}
      examples={suggestions?.examples}
      onSubmit={(text) => {
        updateFlowDraft({ wish: { readingId, text } });
        router.push(notifyHref(readingId));
      }}
    />
  );
}
