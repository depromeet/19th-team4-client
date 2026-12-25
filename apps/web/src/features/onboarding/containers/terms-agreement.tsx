'use client';

import Link from 'next/link';
import { useState } from 'react';

import { isOffline, saveAgreements } from '@/features/onboarding/api';
import { AGREEMENT_ITEMS, TOAST_MESSAGES } from '@/features/onboarding/constants';
import { useOnboardingForm } from '@/features/onboarding/hooks/use-onboarding-form';
import type { AgreementId } from '@/features/onboarding/types';
import { hasAgreedRequiredTerms } from '@/features/onboarding/utils/steps';
import { AgreeRow } from '@/shared/components/ui/agree-row';
import { Button } from '@/shared/components/ui/button';
import { Toast } from '@/shared/components/ui/toast';
import { useToast } from '@/shared/hooks/use-toast';

/** 08 약관 동의 시트의 내용. 저장까지 끝나면 onAgreed 를 부르고, 그동안 버튼을 막는다. */
export function TermsAgreement({ onAgreed }: { onAgreed: () => Promise<void> }) {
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
      await onAgreed();
    } catch {
      showToast(TOAST_MESSAGES.agreementSaveFailed, 'error');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <>
      <div className="flex flex-col gap-2.5 px-6 py-10">
        <AgreeRow
          all
          label="전체 이용약관에 동의합니다."
          checked={isAllAgreed}
          onChange={(event) => toggleAll(event.target.checked)}
        />
        {/* 시안의 선은 높이를 차지하지 않는다. */}
        <div className="-mt-px h-px bg-line-normal" />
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
                      className="-m-3 shrink-0 rounded-12 p-3 focus-visible:outline-2 focus-visible:outline-line-focus"
                    >
                      <span
                        aria-hidden
                        className="block size-5 bg-line-strong"
                        style={{
                          mask: 'url(/images/icons/chevron-right-small.svg) center / contain no-repeat',
                        }}
                      />
                    </Link>
                  )
                }
              />
            </li>
          ))}
        </ul>
      </div>

      <div className="sticky bottom-0 mt-auto bg-background-raised px-4 pt-2 pb-[max(env(safe-area-inset-bottom),2.125rem)]">
        {toast && (
          <div className="absolute inset-x-4 bottom-full mb-1">
            <Toast variant={toast.variant}>{toast.message}</Toast>
          </div>
        )}
        <Button disabled={!canProceed} loading={isSaving} onClick={() => void handleAgree()}>
          동의하기
        </Button>
      </div>
    </>
  );
}
