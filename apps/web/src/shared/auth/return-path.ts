export function parseReturnPath(value: unknown) {
  const paths = [
    '/my',
    '/my/profile',
    '/my/account',
    '/my/notices',
    '/my/inquiry',
    '/my/policy',
    '/my?dialog=logout',
    '/my?dialog=withdraw',
  ] as const;
  return paths.find((path) => path === value);
}

export type ReturnPath = NonNullable<ReturnType<typeof parseReturnPath>>;

export function protectedPath({ pathname, searchParams }: Pick<URL, 'pathname' | 'searchParams'>) {
  const dialog = searchParams.get('dialog');
  if (pathname === '/my' && dialog) {
    return parseReturnPath(`/my?dialog=${dialog}`) ?? '/my';
  }
  return parseReturnPath(pathname);
}

export function loginPath(returnTo: ReturnPath) {
  return '/login?' + new URLSearchParams({ returnTo });
}
