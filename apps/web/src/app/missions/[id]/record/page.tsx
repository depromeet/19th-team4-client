import type { Metadata } from 'next';

import { RecordScreen } from '@/features/mission/containers/record-screen';

export const metadata: Metadata = { title: '오늘의 실천 기록' };

export default function Page({ params }: PageProps<'/missions/[id]/record'>) {
  return <RecordScreen params={params} />;
}
