import { ClientBoundary, ServerErrorState } from '@/shared/components/client-boundary';
import { ReportExitTransition } from '@/shared/components/wish-transition';

import { SajuResultSkeleton } from '../components/saju-result-skeleton';
import { WaterBackground } from '../components/water-background';
import { SajuResultContainer } from './saju-result-container';

/** 07 사주 결과 */
export function SajuResultScreen({ params }: { params: Promise<{ id: string }> }) {
  return (
    <ReportExitTransition>
      <main className="flex flex-1 flex-col">
        <WaterBackground />
        <ClientBoundary fallback={<SajuResultSkeleton />} errorFallback={ServerErrorState}>
          <SajuResultContainer params={params} />
        </ClientBoundary>
      </main>
    </ReportExitTransition>
  );
}
