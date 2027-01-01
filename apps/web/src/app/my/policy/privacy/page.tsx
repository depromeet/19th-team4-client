import { PrivacyConsent } from '@/shared/components/terms/privacy-consent';
import { TermsLayout } from '@/shared/components/terms/terms-layout';

export default function Page() {
  return (
    <TermsLayout title="개인정보 수집·이용 동의" fallback="/my/policy">
      <PrivacyConsent />
    </TermsLayout>
  );
}
