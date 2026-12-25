'use client';

import { usePathname, useSearchParams } from 'next/navigation';

import { GrainCanvas } from '@/features/onboarding/components/grain-canvas';
import type { OnboardingStep } from '@/features/onboarding/constants';
import { useOnboardingForm } from '@/features/onboarding/hooks/use-onboarding-form';
import type { GrainStage } from '@/features/onboarding/utils/grain-background';
import { parseOnboardingStep, resolveAccessibleStep } from '@/features/onboarding/utils/steps';
import { BrowserBoundary } from '@/shared/components/client-boundary';

/** 질문마다의 배경 단계. 시트는 태어난 시간 화면 위에 뜨므로 배경도 그대로다. */
const STEP_STAGES: Record<OnboardingStep, GrainStage> = {
  situation: 1,
  concern: 1,
  name: 2,
  'birth-date': 3,
  'birth-time': 4,
  terms: 4,
  account: 4,
};

function StagedCanvas({ loading }: { loading: boolean }) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { form } = useOnboardingForm();
  // 약관 전문과 로딩은 마지막 질문 다음에 나온다
  const stage =
    pathname === '/onboarding'
      ? STEP_STAGES[resolveAccessibleStep(parseOnboardingStep(searchParams.get('step')), form)]
      : 4;
  return <GrainCanvas stage={stage} loading={loading} />;
}

/**
 * 정보 입력 ~ 사주 분석 로딩 화면 뒤에 깔리는 배경 (화면 전체에 고정).
 * 글자가 잘 읽히도록 배경과 화면 사이에 흰 막을 깐다.
 * 본문이 긴 약관 전문은 전체를, 로딩은 글자가 있는 위쪽을, 질문은 아래쪽을 덮는다.
 */
export function OnboardingBackdrop() {
  const pathname = usePathname();
  const loading = pathname === '/saju/analyzing';
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-1 bg-background-normal">
      <BrowserBoundary fallback={null}>
        <StagedCanvas loading={loading} />
      </BrowserBoundary>
      {pathname.startsWith('/terms/') ? (
        <div className="absolute inset-0 bg-background-normal/85" />
      ) : (
        <>
          <div
            data-active={!loading}
            className="absolute inset-x-0 bottom-0 h-137 bg-linear-to-t from-background-normal to-transparent opacity-0 data-[active=true]:opacity-100 motion-safe:transition-opacity motion-safe:duration-1000"
          />
          <div
            data-active={loading}
            className="absolute inset-x-0 top-0 h-[64%] bg-linear-to-b from-background-normal via-background-normal/95 via-58% to-transparent opacity-0 data-[active=true]:opacity-100 motion-safe:transition-opacity motion-safe:duration-1000"
          />
        </>
      )}
    </div>
  );
}
