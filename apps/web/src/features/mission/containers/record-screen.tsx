import { BackButton } from '@/shared/components/back-button';
import { ClientBoundary } from '@/shared/components/client-boundary';
import { ShellBloom } from '@/shared/components/layout/mobile-shell';
import { ScreenHeader } from '@/shared/components/layout/screen-header';
import { IconLink } from '@/shared/components/ui/icon-button';

import { RecordContainer } from './record-container';

/** 15 순간 기록. 상단 바는 미션을 불러오지 못해도 남는다. (닫기는 홈으로) */
export function RecordScreen({ params }: { params: Promise<{ id: string }> }) {
  return (
    <main className="flex flex-1 flex-col">
      <ShellBloom variant="calm-dark" />
      {/* 이 화면의 좌우 여백은 셸 기본(24px)이 아닌 16px 이다. */}
      <div className="-mx-2 flex flex-1 flex-col">
        <div className="px-1">
          <ScreenHeader
            left={<BackButton fallback="/home" />}
            right={<IconLink icon="close" href="/home" aria-label="기록 그만두기" />}
          />
        </div>
        <ClientBoundary fallback={null}>
          <RecordContainer params={params} />
        </ClientBoundary>
      </div>
    </main>
  );
}
