import type { Metadata } from 'next';

import { SajuAnalyzingScreen } from '@/features/saju/containers/saju-analyzing-screen';

export const metadata: Metadata = { title: '사주 분석 중' };

export default function Page() {
  return <SajuAnalyzingScreen />;
}
