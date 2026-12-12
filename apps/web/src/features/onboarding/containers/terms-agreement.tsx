'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';

import { BottomActions } from '@/shared/components/layout/bottom-actions';
import { Button } from '@/shared/components/ui/button';
import { isOffline, saveAgreements } from '@/features/onboarding/api';
import { useOnboardingForm } from '@/features/onboarding/containers/onboarding-form-provider';
import { AgreeRow } from '@/shared/components/ui/agree-row';
import { Toast } from '@/shared/components/ui/toast';
import { AGREEMENT_ITEMS, TOAST_MESSAGES } from '@/features/onboarding/constants';
import { useToast } from '@/features/onboarding/hooks/use-toast';
import type { AgreementId } from '@/features/onboarding/types';
import { hasAgreedRequiredTerms } from '@/features/onboarding/utils/steps';

export function TermsAgreement() {
  const router = useRouter();
  const { form, updateForm } = useOnboardingForm();
  const { toast, showToast } = useToast();
  const [isSaving, setIsSaving] = useState(false);
  const { agreements } = form;

  const isAllAgreed = AGREEMENT_ITEMS.every(({ id }) => agreements[id]);
  const canProceed = hasAgreedRequiredTerms(agreements);

  const toggleAll = (checked: boolean) => {
    updateForm({
      agreements: { privacy: checked, service: checked, age: checked, marketing: checked },
    });
  };

  const toggleOne = (id: AgreementId, checked: boolean) => {
    updateForm({ agreements: { ...agreements, [id]: checked } });
  };

  const handleAgree = async () => {
    if (isOffline()) {
      showToast(TOAST_MESSAGES.offline, 'offline');
      return;
    }

    setIsSaving(true);
    try {
      await saveAgreements(agreements);
      router.push('/onboarding');
    } catch {
      showToast(TOAST_MESSAGES.agreementSaveFailed);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="flex flex-1 flex-col">
      <h1 className="pt-[76px] text-headline font-semibold text-label-strong">
        앱 사용을 위해
        <br />
        접근 권한을 허용해주세요
      </h1>

      <div className="mt-9">
        <AgreeRow
          all
          label="전체 이용약관에 동의합니다."
          checked={isAllAgreed}
          onChange={(event) => toggleAll(event.target.checked)}
        />
      </div>

      <ul className="mt-2">
        {AGREEMENT_ITEMS.map(({ id, label }) => (
          <li key={id}>
            <AgreeRow
              label={label}
              checked={agreements[id]}
              onChange={(event) => toggleOne(id, event.target.checked)}
            />
          </li>
        ))}
      </ul>

      <BottomActions overlay={toast && <Toast variant={toast.variant}>{toast.message}</Toast>}>
        <Button disabled={!canProceed} loading={isSaving} onClick={handleAgree}>
          동의하기
        </Button>
      </BottomActions>
    </div>
  );
}
