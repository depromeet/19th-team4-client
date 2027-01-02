'use client';

import { useSearchParams } from 'next/navigation';

import { ONBOARDING_STEPS, type OnboardingStep } from '@/features/onboarding/constants';
import { useOnboardingForm } from '@/features/onboarding/hooks/use-onboarding-form';
import { parseOnboardingStep, resolveAccessibleStep } from '@/features/onboarding/utils/steps';
import { BrowserBoundary } from '@/shared/components/client-boundary';
import { GrainCanvas } from '@/shared/components/grain-canvas';
import { useKeyboardInset } from '@/shared/hooks/use-keyboard-inset';
import type { GrainStage } from '@/shared/utils/grain-background';

/** 고민을 묻는 동안은 1단계에 머물고, 그 뒤로 질문마다 한 단계씩 바뀐다 */
const STEP_STAGE: Record<OnboardingStep, GrainStage> = {
  category: 1,
  situation: 1,
  detail: 1,
  name: 2,
  'birth-date': 3,
  'birth-time': 4,
};

function StagedBackdrop() {
  const searchParams = useSearchParams();
  const { form } = useOnboardingForm();
  const keyboardInset = useKeyboardInset();
  const step = resolveAccessibleStep(parseOnboardingStep(searchParams.get('step')), form);
  return (
    <>
      <GrainCanvas stage={STEP_STAGE[step]} />
      {/* 글자가 잘 읽히도록 가운데(고민 분야) 또는 하단(나머지)을 바탕색으로 덮는다 */}
      {step === ONBOARDING_STEPS[0] ? (
        <div
          key="glow"
          className="absolute top-1/2 left-1/2 h-110 w-90 -translate-1/2 rounded-full bg-background-normal opacity-42 blur-[80px]"
        />
      ) : (
        // 키보드가 올라오면 글자를 따라 함께 올라간다. 비는 아래쪽은 키보드가 덮는다.
        <div
          // 가운데 빛과 같은 요소로 이어지면 자리가 미끄러지므로 key 로 나눈다.
          key="gradient"
          className="absolute inset-x-0 bottom-0 h-137 bg-linear-to-t from-background-normal to-transparent"
          style={{ translate: `0 ${-keyboardInset}px` }}
        />
      )}
    </>
  );
}

/** 정보 입력 화면 뒤에 깔리는 배경 (화면 전체에 고정) */
export function OnboardingBackdrop() {
  return (
    <div
      aria-hidden
      className="pointer-events-none fixed inset-0 -z-1 overflow-hidden bg-background-normal"
    >
      <BrowserBoundary fallback={null}>
        <StagedBackdrop />
      </BrowserBoundary>
    </div>
  );
}
