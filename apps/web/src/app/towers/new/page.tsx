import type { Metadata } from 'next';

import { TowerIntroScreen } from '@/features/tower/containers/tower-screens';

export const metadata: Metadata = { title: '돌탑 소개' };

export default function Page({ searchParams }: PageProps<'/towers/new'>) {
  return <TowerIntroScreen searchParams={searchParams} />;
}
