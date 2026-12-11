import { StateMessage, StateMessageButton } from '@/shared/components/state-message';

type AnalysisFailureProps = {
  title?: string;
  description: string;
  action: string;
  onAction: () => void;
};

/** 분석을 읽지 못했을 때 보여주는 안내와 다시 시도 버튼 */
export function AnalysisFailure({
  title = '돌을 읽지 못했어요',
  description,
  action,
  onAction,
}: AnalysisFailureProps) {
  return (
    <StateMessage
      role="alert"
      title={title}
      description={description}
      action={<StateMessageButton onClick={onAction}>{action}</StateMessageButton>}
    />
  );
}
