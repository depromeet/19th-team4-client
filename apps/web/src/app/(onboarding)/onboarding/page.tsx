import { Suspense } from 'react';

import { OnboardingFlow } from '@/features/onboarding/containers/onboarding-flow';

export default function OnboardingPage() {
  // 현재 단계를 URL(?step=)에서 읽으므로 Suspense 경계 안에서 렌더링한다
  return (
    <Suspense>
      <OnboardingFlow />
    </Suspense>
  );
}
