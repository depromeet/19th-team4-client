import { PrivacyConsent } from '@/features/onboarding/components/privacy-consent';
import { TermsDetail } from '@/features/onboarding/containers/terms-detail';

export default function PrivacyTermsPage() {
  return (
    <TermsDetail agreementId="privacy" title="개인정보 수집·이용 동의">
      <PrivacyConsent />
    </TermsDetail>
  );
}
