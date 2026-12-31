import { ClientBoundary, ServerErrorState } from '@/shared/components/client-boundary';

import { ANALYZING_TITLE, AnalyzingBody, AnalyzingView } from '../components/analyzing-view';
import { SajuAnalyzingContainer } from './saju-analyzing-container';

/** 10 사주 분석 로딩. 제목은 정적 셸에, 진행 상황은 브라우저에서 그린다. */
export function SajuAnalyzingScreen() {
  return (
    <AnalyzingView>
      <ClientBoundary
        fallback={<AnalyzingBody title={ANALYZING_TITLE} />}
        errorFallback={ServerErrorState}
      >
        <SajuAnalyzingContainer />
      </ClientBoundary>
    </AnalyzingView>
  );
}
