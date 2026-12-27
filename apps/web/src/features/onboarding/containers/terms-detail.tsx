'use client';

import { useRouter } from 'next/navigation';

import { TermsLayout } from '@/features/onboarding/components/terms-layout';
import { useOnboardingForm } from '@/features/onboarding/hooks/use-onboarding-form';
import type { AgreementId } from '@/features/onboarding/types';
import { Button } from '@/shared/components/ui/button';
import { canGoBack } from '@/shared/utils/history';

type TermsDetailProps = {
  agreementId: AgreementId;
  title: string;
  children: React.ReactNode;
};

/** 약관 전문 화면. 동의하면 해당 항목을 체크하고 약관 동의 화면으로 돌아간다. */
export function TermsDetail({ agreementId, title, children }: TermsDetailProps) {
  const router = useRouter();
  const { form, updateForm } = useOnboardingForm();

  const handleAgree = () => {
    updateForm({ agreements: { ...form.agreements, [agreementId]: true } });
    if (canGoBack()) router.back();
    else router.replace('/terms');
  };

  return (
    <TermsLayout
      title={title}
      fallback="/terms"
      action={<Button onClick={handleAgree}>동의하기</Button>}
    >
      {children}
    </TermsLayout>
  );
}
