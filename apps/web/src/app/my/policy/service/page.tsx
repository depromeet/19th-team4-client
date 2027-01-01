import { ServiceTerms } from '@/shared/components/terms/service-terms';
import { TermsLayout } from '@/shared/components/terms/terms-layout';

export default function Page() {
  return (
    <TermsLayout title="이용약관" fallback="/my/policy">
      <ServiceTerms />
    </TermsLayout>
  );
}
