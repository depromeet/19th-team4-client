import { TermsLayout } from '@/features/onboarding/components/terms-layout';
import { WithdrawalGuide } from '@/features/onboarding/components/withdrawal-guide';
import { ButtonLink } from '@/shared/components/ui/button';
import { WITHDRAWAL_PATH } from '@/shared/routes/my';

export function Withdrawal() {
  return (
    <TermsLayout
      title="계정 삭제 안내"
      fallback="/"
      action={<ButtonLink href={WITHDRAWAL_PATH}>회원 탈퇴하기</ButtonLink>}
    >
      <WithdrawalGuide />
    </TermsLayout>
  );
}
