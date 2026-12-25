import { OnboardingBackdrop } from '@/features/onboarding/containers/onboarding-backdrop';
import { LightTheme } from '@/shared/components/layout/dark-theme';

/** 정보 입력 ~ 사주 분석 로딩은 움직이는 배경 하나를 끊지 않고 함께 쓴다. 다크 시안이 없어 라이트로 둔다. */
export default function OnboardingGroupLayout({ children }: LayoutProps<'/'>) {
  return (
    <>
      <LightTheme />
      <OnboardingBackdrop />
      {children}
    </>
  );
}
