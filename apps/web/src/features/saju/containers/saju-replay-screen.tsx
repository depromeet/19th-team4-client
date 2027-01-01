import { BackButton } from '@/shared/components/back-button';

import { SajuResultLayout } from '../components/saju-result-layout';
import { SajuReplayContainer } from './saju-replay-container';

/** 마이페이지에서 다시 보는 사주 결과. 닫으면 마이페이지로 돌아간다. */
export function SajuReplayScreen() {
  return (
    <SajuResultLayout close={<BackButton fallback="/my" icon="close" label="결과 닫기" />}>
      <SajuReplayContainer />
    </SajuResultLayout>
  );
}
