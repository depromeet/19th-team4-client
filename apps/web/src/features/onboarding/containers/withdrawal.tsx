import Link from 'next/link';

import { TermsLayout } from '@/features/onboarding/components/terms-layout';
import { WithdrawalGuide } from '@/features/onboarding/components/withdrawal-guide';

export function Withdrawal() {
  return (
    <TermsLayout
      title="계정 삭제 안내"
      fallback="/"
      action={
        <Link
          href="/my?dialog=withdraw"
          className="flex h-14 items-center justify-center rounded-16 bg-button-normal text-title-sm text-label-inverse focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-line-focus active:bg-button-pressed"
        >
          회원 탈퇴하기
        </Link>
      }
    >
      <WithdrawalGuide />
    </TermsLayout>
  );
}
