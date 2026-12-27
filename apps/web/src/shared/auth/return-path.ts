import { z } from 'zod';

// Proxy와 OAuth 콜백이 같은 목록을 사용한다. 외부 URL과 임의의 쿼리는 복원하지 않는다.
export const returnPath = z.enum([
  '/my',
  '/my?dialog=withdraw',
  '/my?dialog=logout',
  '/my/profile',
  '/my/account',
  '/my/notices',
  '/my/inquiry',
  '/my/policy',
]);

export type ReturnPath = z.infer<typeof returnPath>;

export function protectedPath({ pathname, searchParams }: Pick<URL, 'pathname' | 'searchParams'>) {
  const dialog = searchParams.get('dialog');
  if (pathname === '/my' && (dialog === 'withdraw' || dialog === 'logout')) {
    return `/my?dialog=${dialog}` as const;
  }
  return returnPath.safeParse(pathname).data;
}

export function loginPath(returnTo: ReturnPath) {
  return '/login?' + new URLSearchParams({ returnTo });
}
