'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';

import { BottomActions } from '@/components/layout/BottomActions';
import { isOffline, saveAgreements } from '@/domains/onboarding/api';
import { useOnboardingForm } from '@/domains/onboarding/components/OnboardingFormProvider';
import { AgreeRow } from '@/domains/onboarding/components/terms/AgreeRow';
import { CtaButton } from '@/domains/onboarding/components/ui/CtaButton';
import { Toast } from '@/domains/onboarding/components/ui/Toast';
import { AGREEMENT_ITEMS, TOAST_MESSAGES } from '@/domains/onboarding/constants';
import { useToast } from '@/domains/onboarding/hooks/useToast';
import type { AgreementId } from '@/domains/onboarding/types';
import { hasAgreedRequiredTerms } from '@/domains/onboarding/utils/steps';

export function TermsAgreement() {
  const router = useRouter();
  const { form, updateForm } = useOnboardingForm();
  const { toastMessage, showToast } = useToast();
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

  // TODO: 약관 상세 웹뷰(URL)가 정해지면 연결
  const openTermsDetail = (_id: AgreementId) => {};

  // 실패해도 체크 상태는 그대로 두고, [동의하기]를 다시 누르면 재시도한다
  const handleAgree = async () => {
    if (isOffline()) {
      showToast(TOAST_MESSAGES.offline);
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
          type="all"
          label="전체 이용약관에 동의합니다."
          checked={isAllAgreed}
          onCheckedChange={toggleAll}
        />
      </div>

      <ul className="mt-2">
        {AGREEMENT_ITEMS.map(({ id, label, hasDetail }) => (
          <li key={id}>
            <AgreeRow
              type="item"
              label={label}
              checked={agreements[id]}
              onCheckedChange={(checked) => toggleOne(id, checked)}
              onDetailClick={hasDetail ? () => openTermsDetail(id) : undefined}
            />
          </li>
        ))}
      </ul>

      <BottomActions overlay={toastMessage && <Toast message={toastMessage} />}>
        <CtaButton disabled={!canProceed} loading={isSaving} onClick={handleAgree}>
          동의하기
        </CtaButton>
      </BottomActions>
    </div>
  );
}
