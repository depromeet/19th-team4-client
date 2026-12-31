import type { Metadata } from 'next';

import { MySajuResultScreen } from '@/features/saju/containers/saju-result-screen';

export const metadata: Metadata = { title: '사주 결과' };

export default function Page() {
  return <MySajuResultScreen />;
}
