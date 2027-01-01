import type { Metadata } from 'next';

import { SajuEditScreen } from '@/features/my/containers/saju-edit-screen';

export const metadata: Metadata = { title: '사주 정보 수정' };

export default function Page() {
  return <SajuEditScreen />;
}
