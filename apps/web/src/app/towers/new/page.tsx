import type { Metadata } from 'next';

import { WishScreen } from '@/features/tower/containers/wish-screen';

export const metadata: Metadata = { title: '소원 입력' };

export default function Page({ searchParams }: PageProps<'/towers/new'>) {
  return <WishScreen searchParams={searchParams} />;
}
