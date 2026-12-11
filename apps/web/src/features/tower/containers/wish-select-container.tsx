'use client';

import { ApiError, useGetSajuWishSuggestions } from '@moun/api/server';
import { useRouter } from 'next/navigation';
import type { ReactNode } from 'react';

import { Button } from '@/shared/components/ui/button';
import { updateFlowDraft, useFlowDraft, wishFor } from '@/shared/stores/flow-draft';

import { MissingReading } from '../components/missing-reading';
import { ReadingNotCompleted } from '../components/reading-not-completed';
import { WishOptions } from '../components/wish-options';
import {
  demoReadingQuery,
  notifyHref,
  type TowerSearchParams,
  useSajuRequestKey,
} from '../hooks/use-saju-request-key';

export function WishSelectContainer({
  searchParams,
  fallback,
}: {
  searchParams: TowerSearchParams;
  fallback: ReactNode;
}) {
  const router = useRouter();
  const requestKey = useSajuRequestKey(searchParams);
  const wish = useFlowDraft((draft) => wishFor(draft, requestKey));
  const name = useFlowDraft((draft) => draft.profile?.name);
  const { data: response, error } = useGetSajuWishSuggestions(requestKey ?? '', {
    query: { enabled: Boolean(requestKey) },
  });

  if (!requestKey) return <MissingReading />;
  if (!response) {
    if (error instanceof ApiError && error.code === 'SAJU_ANALYSIS_NOT_COMPLETED') {
      return <ReadingNotCompleted />;
    }
    if (error) throw error;
    return fallback;
  }

  return (
    <>
      <div className="mt-[30px]">
        <WishOptions
          label={name ? `${name}님 사주로 추천하는 소원` : '사주로 추천하는 소원'}
          suggestions={[...new Set(response.data?.main)]}
          selectedContent={wish?.source === 'suggestion' ? wish.content : null}
          onSelect={(content) =>
            updateFlowDraft({ wish: { requestKey, content, source: 'suggestion' } })
          }
          customWish={wish?.source === 'custom' ? wish.content : null}
          customHref={`/towers/new/wish/custom${demoReadingQuery(requestKey)}`}
        />
      </div>
      <div className="mt-auto pt-8 pb-2">
        <Button disabled={!wish} onClick={() => router.push(notifyHref(requestKey))}>
          소원 빌러가기
        </Button>
      </div>
    </>
  );
}
