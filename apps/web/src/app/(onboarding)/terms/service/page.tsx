import { ServiceTerms } from '@/shared/components/terms/service-terms';
import { TermsDetail } from '@/features/onboarding/containers/terms-detail';

export default function ServiceTermsPage() {
  return (
    <TermsDetail agreementId="service" title="이용약관">
      <ServiceTerms />
    </TermsDetail>
  );
}
