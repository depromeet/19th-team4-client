import { ClientBoundary, ServerErrorState } from '@/shared/components/client-boundary';
import { ScreenHeader } from '@/shared/components/layout/screen-header';
import { IconLink } from '@/shared/components/ui/icon-button';
import { ReportExitTransition } from '@/shared/components/wish-transition';

import { SajuResultContainer } from './saju-result-container';

/** 11 사주 결과. 배경은 saju 레이아웃이 그린다. */
export function SajuResultScreen({ params }: { params: Promise<{ id: string }> }) {
  return (
    <ReportExitTransition>
      <main className="flex flex-1 flex-col">
        {/* 불러오는 중이거나 실패했을 때 쓰는 닫기 버튼. 결과가 열리면 결과의 버튼을 쓴다. */}
        <div className="in-[main:has([data-result])]:hidden">
          <ScreenHeader right={<IconLink icon="close" href="/" aria-label="결과 닫기" />} />
        </div>
        <ClientBoundary fallback={null} errorFallback={ServerErrorState}>
          <SajuResultContainer params={params} />
        </ClientBoundary>
      </main>
    </ReportExitTransition>
  );
}
