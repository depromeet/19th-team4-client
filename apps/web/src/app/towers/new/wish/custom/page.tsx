import type { Metadata } from 'next';

import { CustomWishScreen } from '@/features/tower/containers/tower-screens';

export const metadata: Metadata = { title: '소원 직접 입력' };

export default function Page({ searchParams }: PageProps<'/towers/new/wish/custom'>) {
  return <CustomWishScreen searchParams={searchParams} />;
}
