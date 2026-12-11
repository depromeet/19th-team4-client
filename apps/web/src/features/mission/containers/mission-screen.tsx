import { BackButton } from '@/shared/components/back-button';
import { ClientBoundary } from '@/shared/components/client-boundary';
import { ShellBloom } from '@/shared/components/layout/mobile-shell';
import { ScreenHeader } from '@/shared/components/layout/screen-header';

import { MissionContainer } from './mission-container';

function MissionSkeleton() {
  return (
    <div aria-busy aria-label="미션을 불러오는 중" className="flex flex-col gap-6 pt-3.5">
      <div className="h-4 w-36 animate-pulse rounded bg-surface-card-strong motion-reduce:animate-none" />
      <div className="h-16 w-64 animate-pulse rounded bg-surface-card-strong motion-reduce:animate-none" />
      <div className="h-40 animate-pulse rounded-20 bg-surface-card-strong motion-reduce:animate-none" />
      <div className="h-44 animate-pulse rounded-16 bg-surface-card motion-reduce:animate-none" />
    </div>
  );
}

/** 14 개운 미션 상세. 뒤로 가기는 데이터와 상관없이 늘 보인다. */
export function MissionScreen({ params }: { params: Promise<{ id: string }> }) {
  return (
    <main className="flex flex-1 flex-col">
      <ShellBloom variant="calm" />
      <div className="relative flex flex-1 flex-col">
        <ScreenHeader left={<BackButton fallback="/" />} />
        <ClientBoundary fallback={<MissionSkeleton />}>
          <MissionContainer params={params} />
        </ClientBoundary>
      </div>
    </main>
  );
}
