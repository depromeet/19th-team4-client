import { MobileShell } from '@/shared/components/layout/mobile-shell';
import { OnboardingFormProvider } from '@/features/onboarding/containers/onboarding-form-provider';

export default function OnboardingGroupLayout({ children }: LayoutProps<'/'>) {
  return (
    <MobileShell bloom="calm">
      <OnboardingFormProvider>{children}</OnboardingFormProvider>
    </MobileShell>
  );
}
