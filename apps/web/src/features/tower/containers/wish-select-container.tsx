'use client';

import { ApiError, useListWishSuggestions } from '@moun/api';
import { useRouter } from 'next/navigation';
import type { ReactNode } from 'react';

import { Button } from '@/shared/components/ui/button';
import { updateFlowDraft, useFlowDraft, wishFor } from '@/shared/stores/flow-draft';

import { MissingReading } from '../components/missing-reading';
import { ReadingNotCompleted } from '../components/reading-not-completed';
import { WishOptions } from '../components/wish-options';
import { notifyHref, type TowerSearchParams, useReadingId } from '../hooks/use-reading-id';

export function WishSelectContainer({
  searchParams,
  fallback,
}: {
  searchParams: TowerSearchParams;
  fallback: ReactNode;
}) {
  const router = useRouter();
  const readingId = useReadingId(searchParams);
  const wish = useFlowDraft((draft) => (readingId ? wishFor(draft, readingId) : undefined));
  const { data: suggestions, error } = useListWishSuggestions(readingId ?? '', {
    query: { enabled: Boolean(readingId) },
  });

  if (!readingId) return <MissingReading />;
  if (!suggestions) {
    if (error instanceof ApiError && error.code === 'READING_NOT_COMPLETED') {
      return <ReadingNotCompleted />;
    }
    if (error) throw error;
    return fallback;
  }

  return (
    <>
      <div className="mt-[30px]">
        <WishOptions
          label={`${suggestions.readingName}님 사주로 추천하는 소원`}
          suggestions={suggestions.recommended}
          selectedId={wish?.suggestionId ?? null}
          onSelect={({ id, text }) =>
            updateFlowDraft({ wish: { readingId, text, suggestionId: id } })
          }
          customWish={wish && !wish.suggestionId ? wish.text : null}
          customHref={`/towers/new/wish/custom?reading=${encodeURIComponent(readingId)}`}
        />
      </div>
      <div className="mt-auto pt-8 pb-2">
        <Button disabled={!wish} onClick={() => router.push(notifyHref(readingId))}>
          소원 빌러가기
        </Button>
      </div>
    </>
  );
}
