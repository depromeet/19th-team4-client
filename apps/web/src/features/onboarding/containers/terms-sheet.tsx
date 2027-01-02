'use client';

import Link from 'next/link';
import { useState } from 'react';

import { isOffline, saveAgreements } from '@/features/onboarding/api';
import { AGREEMENT_ITEMS, TOAST_MESSAGES } from '@/features/onboarding/constants';
import { useOnboardingForm } from '@/features/onboarding/hooks/use-onboarding-form';
import type { AgreementId } from '@/features/onboarding/types';
import { hasAgreedRequiredTerms } from '@/features/onboarding/utils/steps';
import { AgreeRow } from '@/shared/components/ui/agree-row';
import { BottomSheet, SheetToast } from '@/shared/components/ui/bottom-sheet';
import { Button } from '@/shared/components/ui/button';
import { Icon } from '@/shared/components/ui/icon';
import { Toast } from '@/shared/components/ui/toast';
import { useToast } from '@/shared/hooks/use-toast';

type TermsSheetProps = {
  open: boolean;
  onClose: () => void;
  onAgreed: () => void;
};

/** 약관 동의 시트. 필수 약관에 모두 동의해야 넘어갈 수 있다. */
export function TermsSheet({ open, onClose, onAgreed }: TermsSheetProps) {
  const { form, updateForm } = useOnboardingForm();
  const { toast, showToast } = useToast();
  const [isSaving, setIsSaving] = useState(false);
  const { agreements } = form;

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
      updateForm({ agreed: true });
      onAgreed();
    } catch {
      showToast(TOAST_MESSAGES.agreementSaveFailed, 'error');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <BottomSheet open={open} onClose={onClose} title={'사주 풀이를 위해\n약관 동의가 필요해요'}>
      <div className="flex flex-col gap-2.5 px-6 py-10">
        <AgreeRow
          all
          label="전체 이용약관에 동의합니다."
          checked={AGREEMENT_ITEMS.every(({ id }) => agreements[id])}
          onChange={(event) => toggleAll(event.target.checked)}
        />
        <hr className="border-line-normal" />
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
                      className="-m-3 flex shrink-0 p-3 text-label-assistive focus-visible:outline-2 focus-visible:outline-line-focus"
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
      <div className="mt-auto px-4 pt-2 pb-4">
        <Button
          disabled={!hasAgreedRequiredTerms(agreements)}
          loading={isSaving}
          onClick={handleAgree}
        >
          동의하기
        </Button>
      </div>
      {toast && (
        <SheetToast>
          <Toast variant={toast.variant}>{toast.message}</Toast>
        </SheetToast>
      )}
    </BottomSheet>
  );
}
