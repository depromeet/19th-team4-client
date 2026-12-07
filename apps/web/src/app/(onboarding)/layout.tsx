import { MobileShell } from '@/components/layout/MobileShell';
import { OnboardingFormProvider } from '@/domains/onboarding/components/OnboardingFormProvider';

export default function OnboardingGroupLayout({ children }: LayoutProps<'/'>) {
  return (
    <MobileShell bloom="calm">
      <OnboardingFormProvider>{children}</OnboardingFormProvider>
    </MobileShell>
  );
}
