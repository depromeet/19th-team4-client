import { LoadingStep } from '@/shared/components/ui/loading-step';

type AnalyzingStepsProps = {
  steps: readonly string[];
  /** 완료한 단계 수. 그다음 단계가 진행 중이다. */
  completed: number;
  /** 진행 중이던 단계가 실패했는지 */
  failed?: boolean;
};

export function AnalyzingSteps({ steps, completed, failed }: AnalyzingStepsProps) {
  const current = failed ? 'failed' : 'progress';
  return (
    <ol aria-label="분석 단계">
      {steps.map((step, index) => (
        <LoadingStep
          key={step}
          label={step}
          state={index < completed ? 'done' : index === completed ? current : 'waiting'}
        />
      ))}
    </ol>
  );
}
