'use client';

import { ApiError, useGetSajuWishSuggestions } from '@moun/api/server';
import { useRouter } from 'next/navigation';
import { type ReactNode, useState } from 'react';

import { InlineBanner } from '@/shared/components/ui/inline-banner';
import { Toast } from '@/shared/components/ui/toast';
import { useKeyboardInset } from '@/shared/hooks/use-keyboard-inset';
import { useOnlineStatus } from '@/shared/hooks/use-online-status';
import { useToast } from '@/shared/hooks/use-toast';
import { useUrlFlag } from '@/shared/hooks/use-url-flag';
import { updateFlowDraft, useFlowDraft, wishFor } from '@/shared/stores/flow-draft';
import { wishTextSchema } from '@/shared/utils/wish';

import { MissingReading } from '../components/missing-reading';
import { ReadingNotCompleted } from '../components/reading-not-completed';
import { WishForm } from '../components/wish-form';
import { type TowerSearchParams, useSajuRequestKey } from '../hooks/use-saju-request-key';

type WishContainerProps = {
  searchParams: TowerSearchParams;
  /** 화면 제목. 분석이 없어 소원을 빌 수 없으면 보이지 않는다 */
  title: ReactNode;
  /** 추천을 불러오는 동안 그 자리에 보여 줄 스켈레톤 */
  suggestionsFallback: ReactNode;
};

export function WishContainer({ searchParams, title, suggestionsFallback }: WishContainerProps) {
  const router = useRouter();
  const requestKey = useSajuRequestKey(searchParams);
  const savedWish = useFlowDraft((draft) => wishFor(draft, requestKey));
  const name = useFlowDraft((draft) => draft.profile?.name);
  const [text, setText] = useState(savedWish?.content ?? '');
  const online = useOnlineStatus();
  const keyboardInset = useKeyboardInset();
  const { toast, showToast } = useToast();
  useUrlFlag('saveError', () => showToast('소원을 저장하지 못했어요. 다시 시도해주세요', 'error'));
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
  const suggestions = [
    ...new Set(
      (response?.data?.main ?? []).flatMap((content) => {
        const parsed = wishTextSchema.safeParse(content);
        return parsed.success ? [parsed.data] : [];
      }),
    ),
  ];

  const submit = () => {
    const wish = wishTextSchema.safeParse(text);
    if (!wish.success) return;
    if (!online) {
      showToast('인터넷 연결을 확인해주세요', 'offline');
      return;
    }
    updateFlowDraft({
      requestKey,
      wish: {
        requestKey,
        content: wish.data,
        source: suggestions.includes(wish.data) ? 'suggestion' : 'custom',
      },
    });
    // 저장하지 못하면 이 화면으로 돌아오므로 기록을 겹쳐 쌓지 않는다.
    router.replace('/towers/new/complete');
  };

  return (
    <>
      {title}
      {/* 글자 수 줄의 아래 끝은 화면 아래에서 40px (홈 인디케이터 포함). 키보드가 열리면 그 위로 올린다. */}
      <div
        className="mt-auto pt-8"
        style={{
          paddingBottom: `max(0.375rem, calc(2.5rem - env(safe-area-inset-bottom)), calc(${keyboardInset}px + 0.5rem - env(safe-area-inset-bottom)))`,
        }}
      >
        <WishForm
          label={name ? `${name}님 사주로 추천하는 소원` : '사주로 추천하는 소원'}
          suggestions={suggestions}
          notice={
            !response &&
            (error && !isFetching ? (
              <InlineBanner onClick={() => void refetch()}>
                추천 소원을 불러오지 못했어요. 탭해서 다시 시도
              </InlineBanner>
            ) : (
              suggestionsFallback
            ))
          }
          toast={toast && <Toast variant={toast.variant}>{toast.message}</Toast>}
          value={text}
          onChange={setText}
          onSubmit={submit}
        />
      </div>
    </>
  );
}
