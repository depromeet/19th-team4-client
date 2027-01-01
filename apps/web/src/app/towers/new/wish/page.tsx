import type { Metadata } from 'next';

import { WishSelectScreen } from '@/features/tower/containers/tower-screens';

export const metadata: Metadata = { title: '소원 선택' };

export default function Page({ searchParams }: PageProps<'/towers/new/wish'>) {
  return <WishSelectScreen searchParams={searchParams} />;
}
