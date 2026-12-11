import { StateMessage } from '@/shared/components/state-message';

/** 분석이 아직 끝나지 않았거나 실패해 소원을 빌 수 없을 때 */
export function ReadingNotCompleted() {
  return (
    <StateMessage
      title="사주 분석이 끝나지 않았어요"
      description="분석이 끝난 뒤에 소원을 골라 주세요."
    />
  );
}
