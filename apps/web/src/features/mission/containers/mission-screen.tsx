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
