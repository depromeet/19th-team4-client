'use client';

import { getCompleteMissionMutationKey } from '@moun/api/server';
import { useIsMutating } from '@tanstack/react-query';

import { BackButton } from '@/shared/components/back-button';
import { ClientBoundary } from '@/shared/components/client-boundary';
import { ShellBloom } from '@/shared/components/layout/mobile-shell';
import { ScreenHeader } from '@/shared/components/layout/screen-header';
import { IconLink } from '@/shared/components/ui/icon-button';
import { Skeleton } from '@/shared/components/ui/skeleton';

import { RecordContainer } from './record-container';

/** 15 실천 기록 */
export function RecordScreen({ params }: { params: Promise<{ id: string }> }) {
  const saving = useIsMutating({ mutationKey: getCompleteMissionMutationKey() }) > 0;
  return (
    <main className="flex flex-1 flex-col">
      <ShellBloom variant="calm" />
      <ScreenHeader
        left={<BackButton fallback="/home" />}
        right={
          <IconLink
            icon="close"
            href={saving ? '/home?later=1' : '/home'}
            aria-label="기록 그만두기"
          />
        }
      />
      <ClientBoundary
        fallback={
          <div aria-busy aria-label="기록을 준비하는 중" className="flex flex-col gap-6 pt-6">
            <Skeleton className="h-8 w-60" />
            <Skeleton className="h-40 max-w-none rounded-16" />
          </div>
        }
      >
        <RecordContainer params={params} />
      </ClientBoundary>
    </main>
  );
}
