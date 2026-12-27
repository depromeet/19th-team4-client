import type { Metadata } from 'next';

import { Withdrawal } from '@/features/onboarding/containers/withdrawal';

export const metadata: Metadata = {
  title: '모운 계정 삭제 안내',
  description: '모운 계정과 기록을 직접 삭제하거나 이메일로 삭제를 요청하는 방법을 안내합니다.',
};

export default function WithdrawalPage() {
  return <Withdrawal />;
}
