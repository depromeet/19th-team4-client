'use client';

import { useRouter } from 'next/navigation';

import { updateFlowDraft, useFlowDraft, wishFor } from '@/shared/stores/flow-draft';

import { CustomWishForm } from '../components/custom-wish-form';
import { MissingReading } from '../components/missing-reading';
import {
  notifyHref,
  type TowerSearchParams,
  useSajuRequestKey,
} from '../hooks/use-saju-request-key';

export function CustomWishContainer({ searchParams }: { searchParams: TowerSearchParams }) {
  const router = useRouter();
  const requestKey = useSajuRequestKey(searchParams);
  const wish = useFlowDraft((draft) => wishFor(draft, requestKey));

  if (!requestKey) return <MissingReading />;
  return (
    <CustomWishForm
      key={requestKey}
      defaultText={wish?.source === 'custom' ? wish.content : ''}
      onSubmit={(content) => {
        updateFlowDraft({ wish: { requestKey, content, source: 'custom' } });
        router.push(notifyHref(requestKey));
      }}
    />
  );
}
