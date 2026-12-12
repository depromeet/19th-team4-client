import { OnboardingFormProvider } from '@/features/onboarding/containers/onboarding-form-provider';
import { ShellBloom } from '@/shared/components/layout/mobile-shell';

/** 온보딩 화면은 잔잔한(calm) 블룸을 깔고, 입력값을 화면 간에 공유한다 */
export default function OnboardingGroupLayout({ children }: LayoutProps<'/'>) {
  return (
    <>
      <ShellBloom variant="calm" />
      <OnboardingFormProvider>{children}</OnboardingFormProvider>
    </>
  );
}
