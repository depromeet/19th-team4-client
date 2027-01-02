import { ClientBoundary, ServerErrorState } from '@/shared/components/client-boundary';

import { AnalyzingTitle, AnalyzingView } from '../components/analyzing-view';
import { SajuAnalyzingContainer } from './saju-analyzing-container';

/** 06 사주 분석 로딩. 틀은 정적 셸에, 진행 상황은 브라우저에서 그린다. */
export function SajuAnalyzingScreen() {
  return (
    <AnalyzingView>
      <ClientBoundary
        fallback={<AnalyzingTitle>{'사주를\n읽고 있어요'}</AnalyzingTitle>}
        errorFallback={ServerErrorState}
      >
        <SajuAnalyzingContainer />
      </ClientBoundary>
    </AnalyzingView>
  );
}
