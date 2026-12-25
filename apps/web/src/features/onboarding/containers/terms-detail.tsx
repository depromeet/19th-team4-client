'use client';

import { useRouter } from 'next/navigation';

import { useOnboardingForm } from '@/features/onboarding/hooks/use-onboarding-form';
import type { AgreementId } from '@/features/onboarding/types';
import { BackButton } from '@/shared/components/back-button';
import { BottomActions } from '@/shared/components/layout/bottom-actions';
import { ScreenHeader } from '@/shared/components/layout/screen-header';
import { Button } from '@/shared/components/ui/button';
import { canGoBack } from '@/shared/utils/history';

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
    else router.replace('/onboarding?step=terms');
  };

  return (
    <div className="flex flex-1 flex-col">
      <ScreenHeader
        left={<BackButton fallback="/onboarding?step=terms" />}
        right={<span className="block size-11" />}
      >
        <h1 className="text-center text-title-md text-label-strong">{title}</h1>
      </ScreenHeader>

      <div className="flex flex-col gap-8 pt-5 pb-10 text-body-md wrap-break-word text-label-normal">
        {children}
      </div>

      <BottomActions>
        <Button onClick={handleAgree}>동의하기</Button>
      </BottomActions>
    </div>
  );
}
