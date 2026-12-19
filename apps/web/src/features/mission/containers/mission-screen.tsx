import { BackButton } from '@/shared/components/back-button';
import { ClientBoundary } from '@/shared/components/client-boundary';
import { ShellBloom } from '@/shared/components/layout/mobile-shell';
import { ScreenHeader } from '@/shared/components/layout/screen-header';
import { Skeleton } from '@/shared/components/ui/skeleton';

import { MissionContainer } from './mission-container';

function MissionSkeleton() {
  return (
    <div aria-busy aria-label="미션을 불러오는 중" className="flex flex-col gap-6 pt-3.5">
      <Skeleton className="w-36 rounded bg-background-card-strong" />
      <Skeleton className="h-16 w-64 max-w-none rounded bg-background-card-strong" />
      <Skeleton className="h-40 max-w-none rounded-20 bg-background-card-strong" />
      <Skeleton className="h-44 max-w-none rounded-16" />
    </div>
  );
}

/** 14 개운 미션 상세. 뒤로 가기는 데이터와 상관없이 늘 보인다. */
export function MissionScreen({ params }: { params: Promise<{ id: string }> }) {
  return (
    <main className="flex flex-1 flex-col">
      <ShellBloom variant="calm-dark" />
      {/* 이 화면의 좌우 여백은 셸 기본(24px)이 아닌 16px 이다. */}
      <div className="relative -mx-2 flex flex-1 flex-col">
        <div className="px-1">
          <ScreenHeader left={<BackButton fallback="/home" />} />
        </div>
        <ClientBoundary fallback={<MissionSkeleton />}>
          <MissionContainer params={params} />
        </ClientBoundary>
      </div>
    </main>
  );
}
