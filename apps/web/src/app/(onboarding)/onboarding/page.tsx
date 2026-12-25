import { SocialLoginButtons } from '@/features/auth/components/social-login-buttons';
import { OnboardingFlow } from '@/features/onboarding/containers/onboarding-flow';
import { BrowserBoundary } from '@/shared/components/client-boundary';

export default function OnboardingPage() {
  // 현재 단계(?step=)와 저장된 입력값을 읽은 뒤에 단계를 판단하므로 브라우저에서만 그린다.
  // 정보 입력(onboarding)과 로그인(auth)은 서로 다른 기능이라 여기서 조립한다.
  return (
    <BrowserBoundary fallback={null}>
      <OnboardingFlow loginActions={<SocialLoginButtons entry="onboarding" />} />
    </BrowserBoundary>
  );
}
