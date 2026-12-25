'use client';

import { usePathname, useSearchParams } from 'next/navigation';

import { GrainCanvas } from '@/features/onboarding/components/grain-canvas';
import { ONBOARDING_STEPS } from '@/features/onboarding/constants';
import { useOnboardingForm } from '@/features/onboarding/hooks/use-onboarding-form';
import type { GrainStage } from '@/features/onboarding/utils/grain-background';
import { parseOnboardingStep, resolveAccessibleStep } from '@/features/onboarding/utils/steps';
import { BrowserBoundary } from '@/shared/components/client-boundary';

/** 정보 입력은 질문 순서가 곧 배경 단계(1~4)이고, 약관 화면은 첫 단계다. */
function useBackdropStage(): GrainStage {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { form } = useOnboardingForm();
  if (pathname !== '/onboarding') return 1;
  const step = resolveAccessibleStep(parseOnboardingStep(searchParams.get('step')), form);
  return (ONBOARDING_STEPS.indexOf(step) + 1) as GrainStage;
}

function StagedCanvas() {
  return <GrainCanvas stage={useBackdropStage()} />;
}

/**
 * 약관 동의 ~ 정보 입력 화면 뒤에 깔리는 배경 (화면 전체에 고정).
 * 글자가 잘 읽히도록 배경과 화면 사이에 흰 막을 깐다. 본문이 긴 약관 전문은 전체를, 나머지는 하단만 덮는다.
 */
export function OnboardingBackdrop() {
  const isTermsDetail = usePathname().startsWith('/terms/');
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-1 bg-background-normal">
      <BrowserBoundary fallback={null}>
        <StagedCanvas />
      </BrowserBoundary>
      {isTermsDetail ? (
        <div className="absolute inset-0 bg-background-normal/85" />
      ) : (
        <div className="absolute inset-x-0 bottom-0 h-137 bg-linear-to-t from-background-normal to-transparent" />
      )}
    </div>
  );
}
