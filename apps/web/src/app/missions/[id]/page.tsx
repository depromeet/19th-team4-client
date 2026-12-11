import type { Metadata } from 'next';

import { MissionScreen } from '@/features/mission/containers/mission-screen';

export const metadata: Metadata = { title: '오늘의 개운 미션' };

export default function Page({ params }: PageProps<'/missions/[id]'>) {
  return <MissionScreen params={params} />;
}
