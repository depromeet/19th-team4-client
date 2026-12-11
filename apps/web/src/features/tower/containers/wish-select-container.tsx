'use client';

import { useGetSajuReadingSuspense, useListWishSuggestionsSuspense } from '@moun/api';
import { useRouter } from 'next/navigation';

import { Button } from '@/shared/components/ui/button';
import { updateFlowDraft, useFlowDraft, wishFor } from '@/shared/stores/flow-draft';

import { MissingReading } from '../components/missing-reading';
import { ReadingNotCompleted } from '../components/reading-not-completed';
import { WishOptions } from '../components/wish-options';
import { notifyHref, type TowerSearchParams, useReadingId } from '../hooks/use-reading-id';

export function WishSelectContainer({ searchParams }: { searchParams: TowerSearchParams }) {
  const readingId = useReadingId(searchParams);
  return readingId ? <ReadingWishSelect readingId={readingId} /> : <MissingReading />;
}

function ReadingWishSelect({ readingId }: { readingId: string }) {
  const { data: reading } = useGetSajuReadingSuspense(readingId);
  if (reading.status !== 'COMPLETED') return <ReadingNotCompleted />;
  return <WishSelect readingId={readingId} name={reading.name} />;
}

function WishSelect({ readingId, name }: { readingId: string; name: string }) {
  const router = useRouter();
  const { data: suggestions } = useListWishSuggestionsSuspense(readingId);
  const wish = useFlowDraft((draft) => wishFor(draft, readingId));

  return (
    <>
      <div className="mt-[30px]">
        <WishOptions
          label={`${name}님 사주로 추천하는 소원`}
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
