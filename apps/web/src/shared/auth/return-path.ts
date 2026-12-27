import { z } from 'zod';

import { ACCOUNT_DIALOGS, MY_SECTIONS } from '@/shared/routes/my';

// 외부 URL과 임의의 쿼리는 복원하지 않는다.
export const returnPath = z.enum([
  '/my',
  ...MY_SECTIONS.map(({ section }) => `/my/${section}` as const),
  ...ACCOUNT_DIALOGS.map((dialog) => `/my?dialog=${dialog}` as const),
]);

export type ReturnPath = z.infer<typeof returnPath>;

export function protectedPath({ pathname, searchParams }: Pick<URL, 'pathname' | 'searchParams'>) {
  const dialog = searchParams.get('dialog');
  if (pathname === '/my' && dialog) {
    return returnPath.safeParse(`/my?dialog=${dialog}`).data ?? '/my';
  }
  return returnPath.safeParse(pathname).data;
}

export function loginPath(returnTo: ReturnPath) {
  return '/login?' + new URLSearchParams({ returnTo });
}
