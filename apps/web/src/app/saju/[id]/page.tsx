import type { Metadata } from 'next';

import { SajuResultScreen } from '@/features/saju/containers/saju-result-screen';

export const metadata: Metadata = { title: '사주 결과' };

export default function Page({ params }: PageProps<'/saju/[id]'>) {
  return <SajuResultScreen params={params} />;
}
