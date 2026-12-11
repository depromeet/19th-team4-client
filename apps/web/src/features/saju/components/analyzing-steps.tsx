import * as m from 'motion/react-m';
import Image from 'next/image';

import { cn } from '@/shared/utils/cn';

import check from '../assets/check.svg';

type AnalyzingStepsProps = {
  steps: readonly string[];
  /** 완료한 단계 수. 그다음 단계가 진행 중이다. */
  completed: number;
};

type StepState = 'done' | 'progress' | 'waiting';

/** 분석 단계 목록 (Figma `Loading Step`: Done, Progress, Waiting) */
export function AnalyzingSteps({ steps, completed }: AnalyzingStepsProps) {
  return (
    <ol aria-label="분석 단계">
      {steps.map((step, index) => {
        const state: StepState =
          index < completed ? 'done' : index === completed ? 'progress' : 'waiting';
        return (
          <li
            key={step}
            aria-current={state === 'progress' ? 'step' : undefined}
            className={cn(
              'flex items-center gap-3 py-[11px] text-body-lg',
              state === 'waiting' && 'text-label-disabled',
            )}
          >
            <StepIndicator state={state} />
            {step}
            {state === 'done' && <span className="sr-only">(완료)</span>}
          </li>
        );
      })}
    </ol>
  );
}

function StepIndicator({ state }: { state: StepState }) {
  if (state === 'done') {
    // 단계를 마치면 체크가 튀어나온다.
    return (
      <m.span
        aria-hidden
        initial={{ opacity: 0, scale: 0.4 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ type: 'spring', visualDuration: 0.3, bounce: 0.45 }}
        className="flex size-5.5 items-center justify-center rounded-full bg-label-strong"
      >
        <Image src={check} alt="" width={10} height={8} />
      </m.span>
    );
  }
  return (
    <span
      aria-hidden
      className={cn(
        'size-5.5 rounded-full border-2',
        state === 'progress'
          ? 'animate-spin border-label-strong/20 border-t-label-strong motion-reduce:animate-none'
          : 'border-label-strong',
      )}
    />
  );
}
