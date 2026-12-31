import { SocialLoginButtons } from '@/features/auth/containers/social-login-buttons';
import { OnboardingBackdrop } from '@/features/onboarding/containers/onboarding-backdrop';
import { OnboardingFlow } from '@/features/onboarding/containers/onboarding-flow';
import { ClientBoundary } from '@/shared/components/client-boundary';

export default function OnboardingPage() {
  // 현재 단계(?step=)와 저장된 입력값을 읽은 뒤에 단계를 판단하므로 브라우저에서만 그린다
  return (
    <>
      <OnboardingBackdrop />
      <ClientBoundary fallback={null}>
        <OnboardingFlow accountButtons={<SocialLoginButtons entry="onboarding" />} />
      </ClientBoundary>
    </>
  );
}
