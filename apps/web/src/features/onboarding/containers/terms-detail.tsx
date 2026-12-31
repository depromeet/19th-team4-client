'use client';

import { useRouter } from 'next/navigation';

import { TermsLayout } from '@/features/onboarding/components/terms-layout';
import { useOnboardingForm } from '@/features/onboarding/hooks/use-onboarding-form';
import type { AgreementId } from '@/features/onboarding/types';
import { Button } from '@/shared/components/ui/button';
import { canGoBack } from '@/shared/utils/history';

/** 약관 동의 시트가 열린 마지막 입력 단계 */
const TERMS_SHEET_HREF = '/onboarding?step=birth-time&sheet=terms';

type TermsDetailProps = {
  agreementId: AgreementId;
  title: string;
  children: React.ReactNode;
};

/** 약관 전문 화면. 동의하면 해당 항목을 체크하고 약관 동의 시트로 돌아간다. */
export function TermsDetail({ agreementId, title, children }: TermsDetailProps) {
  const router = useRouter();
  const { form, updateForm } = useOnboardingForm();

  const handleAgree = () => {
    updateForm({ agreements: { ...form.agreements, [agreementId]: true } });
    if (canGoBack()) router.back();
    else router.replace(TERMS_SHEET_HREF);
  };

  return (
    <TermsLayout
      title={title}
      fallback={TERMS_SHEET_HREF}
      action={<Button onClick={handleAgree}>동의하기</Button>}
    >
      {children}
    </TermsLayout>
  );
}
