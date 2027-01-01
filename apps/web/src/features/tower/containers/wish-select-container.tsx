'use client';

import { ApiError, useGetSajuWishSuggestions } from '@moun/api/server';
import { useRouter } from 'next/navigation';
import type { ReactNode } from 'react';

import { BottomActions } from '@/shared/components/layout/bottom-actions';
import { Button } from '@/shared/components/ui/button';
import { InlineBanner } from '@/shared/components/ui/inline-banner';
import { updateFlowDraft, useFlowDraft, wishFor } from '@/shared/stores/flow-draft';
import { wishTextSchema } from '@/shared/utils/wish';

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
  const {
    data: response,
    error,
    refetch,
    isFetching,
  } = useGetSajuWishSuggestions(requestKey ?? '', {
    query: { enabled: Boolean(requestKey) },
  });

  if (!requestKey) return <MissingReading />;
  if (!response && error instanceof ApiError) {
    if (error.code === 'SAJU_ANALYSIS_NOT_COMPLETED') return <ReadingNotCompleted />;
    if (error.status === 401) throw error;
  }

  // 소원은 18자까지 저장되므로 더 긴 추천은 고를 수 없게 뺀다.
  const suggestions = (response?.data?.main ?? []).flatMap((content) => {
    const parsed = wishTextSchema.safeParse(content);
    return parsed.success ? [parsed.data] : [];
  });
  // 추천을 못 불러와도 직접 입력한 소원으로는 넘어갈 수 있다.
  const canSubmit =
    wish?.source === 'custom' ||
    (wish?.source === 'suggestion' && suggestions.includes(wish.content));

  return (
    <>
      <div className="mt-[34px]">
        <WishOptions
          label={name ? `${name}님 사주로 추천하는 소원` : '사주로 추천하는 소원'}
          suggestions={[...new Set(suggestions)]}
          selectedContent={wish?.source === 'suggestion' ? wish.content : null}
          onSelect={(content) =>
            updateFlowDraft({ wish: { requestKey, content, source: 'suggestion' } })
          }
          customWish={wish?.source === 'custom' ? wish.content : null}
          customHref={`/towers/new/wish/custom${demoReadingQuery(requestKey)}`}
          notice={
            !response &&
            (error && !isFetching ? (
              <InlineBanner onClick={() => void refetch()}>
                추천 소원을 불러오지 못했어요. 탭해서 다시 시도
              </InlineBanner>
            ) : (
              fallback
            ))
          }
        />
      </div>
      <BottomActions>
        <Button disabled={!canSubmit} onClick={() => router.push(notifyHref(requestKey))}>
          다음
        </Button>
      </BottomActions>
    </>
  );
}
