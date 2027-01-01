import { IconLink } from '@/shared/components/ui/icon-button';
import { ReportExitTransition } from '@/shared/components/wish-transition';

import { SajuResultLayout } from '../components/saju-result-layout';
import { SajuResultContainer } from './saju-result-container';

/** 07 사주 결과 */
export function SajuResultScreen({ params }: { params: Promise<{ id: string }> }) {
  return (
    <ReportExitTransition>
      <SajuResultLayout close={<IconLink icon="close" href="/" aria-label="결과 닫기" />}>
        <SajuResultContainer params={params} />
      </SajuResultLayout>
    </ReportExitTransition>
  );
}
