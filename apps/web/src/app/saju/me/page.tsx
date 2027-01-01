import type { Metadata } from 'next';

import { SajuReplayScreen } from '@/features/saju/containers/saju-replay-screen';

export const metadata: Metadata = { title: '내 사주 풀이' };

export default function Page() {
  return <SajuReplayScreen />;
}
