import { BackButton } from '@/shared/components/back-button';
import { ClientBoundary } from '@/shared/components/client-boundary';
import { ShellBloom } from '@/shared/components/layout/mobile-shell';
import { ScreenHeader } from '@/shared/components/layout/screen-header';

import { MissionSkeleton } from '../components/mission-detail';
import { MissionContainer } from './mission-container';

/** 14 개운 미션 상세. 뒤로 가기는 데이터와 상관없이 늘 보인다. */
export function MissionScreen({ params }: { params: Promise<{ id: string }> }) {
  return (
    <main className="flex flex-1 flex-col">
      <ShellBloom variant="calm" />
      <div className="relative flex flex-1 flex-col">
        <ScreenHeader left={<BackButton fallback="/home" />} />
        <ClientBoundary fallback={<MissionSkeleton />}>
          <MissionContainer params={params} />
        </ClientBoundary>
      </div>
    </main>
  );
}
