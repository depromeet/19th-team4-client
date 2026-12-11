import { LoadingStep } from '@/shared/components/ui/loading-step';

type AnalyzingStepsProps = {
  steps: readonly string[];
  /** 완료한 단계 수. 그다음 단계가 진행 중이다. */
  completed: number;
};

export function AnalyzingSteps({ steps, completed }: AnalyzingStepsProps) {
  return (
    <ol aria-label="분석 단계">
      {steps.map((step, index) => (
        <LoadingStep
          key={step}
          label={step}
          state={index < completed ? 'done' : index === completed ? 'progress' : 'waiting'}
        />
      ))}
    </ol>
  );
}
