'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';

import { BottomActions } from '@/shared/components/layout/bottom-actions';
import { Button } from '@/shared/components/ui/button';
import { Icon } from '@/shared/components/ui/icon';
import { isOffline, saveAgreements } from '@/features/onboarding/api';
import { QuestionTitle } from '@/features/onboarding/components/question-title';
import { useOnboardingForm } from '@/features/onboarding/hooks/use-onboarding-form';
import { AgreeRow } from '@/shared/components/ui/agree-row';
import { Toast } from '@/shared/components/ui/toast';
import { AGREEMENT_ITEMS, TOAST_MESSAGES } from '@/features/onboarding/constants';
import { useToast } from '@/shared/hooks/use-toast';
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
      showToast(TOAST_MESSAGES.agreementSaveFailed, 'error');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="flex flex-1 flex-col">
      <div className="flex flex-1 flex-col justify-end pt-14 pb-6">
        <QuestionTitle>{'앱 사용을 위해\n접근 권한을 허용해주세요'}</QuestionTitle>

        <div className="mt-5 flex flex-col">
          <AgreeRow
            all
            label="전체 이용약관에 동의합니다."
            checked={isAllAgreed}
            onChange={(event) => toggleAll(event.target.checked)}
          />
          <div className="my-1 h-px bg-line-strong" />
          <ul>
            {AGREEMENT_ITEMS.map(({ id, label, href }) => (
              <li key={id}>
                <AgreeRow
                  label={label}
                  checked={agreements[id]}
                  onChange={(event) => toggleOne(id, event.target.checked)}
                  detail={
                    href && (
                      <Link
                        href={href}
                        aria-label={`${label} 전문 보기`}
                        className="-m-3 flex shrink-0 rounded-12 p-3 text-label-assistive focus-visible:outline-2 focus-visible:outline-line-focus"
                      >
                        <Icon name="chevron-right" size={20} />
                      </Link>
                    )
                  }
                />
              </li>
            ))}
          </ul>
        </div>
      </div>

      <BottomActions overlay={toast && <Toast variant={toast.variant}>{toast.message}</Toast>}>
        <Button disabled={!canProceed} loading={isSaving} onClick={handleAgree}>
          다음
        </Button>
      </BottomActions>
    </div>
  );
}
