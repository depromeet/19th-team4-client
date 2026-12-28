import type { Metadata } from 'next';
import { Suspense } from 'react';

import { Login } from '@/features/auth/containers/login';

export const metadata: Metadata = { title: '로그인' };

export default function Page({ searchParams }: PageProps<'/login'>) {
  return (
    <Suspense>
      <Login searchParams={searchParams} />
    </Suspense>
  );
}
