'use client';

import { useRouter, useSearchParams } from 'next/navigation';

import { StoneScreen } from '@/features/stone/containers/stone-screen';
import { useFlowDraft } from '@/shared/stores/flow-draft';

export function StoneContainer({ page = 'home' }: { page?: 'foundation' | 'home' | 'stacking' }) {
  const router = useRouter();
  const completed = useSearchParams().get('stacked') === '1';
  const name = useFlowDraft((draft) => draft.profile?.name);
  const wish = useFlowDraft((draft) => draft.wish?.content);
  return (
    <StoneScreen
      page={page}
      previewName={name}
      previewWish={wish}
      previewCompletedInitially={completed}
      animateHeightInitially={page === 'home' && completed}
      onFoundationPlaced={() => router.push('/home')}
      onMissionRequested={() => router.push('/missions/1')}
      onStacked={() => router.replace('/home?stacked=1')}
    />
  );
}
