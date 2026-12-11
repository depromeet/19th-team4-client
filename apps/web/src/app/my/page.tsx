import type { Metadata } from 'next';

import { MyPageScreen } from '@/features/my/containers/my-page-screen';

export const metadata: Metadata = { title: '마이' };

export default function Page() {
  return <MyPageScreen />;
}
