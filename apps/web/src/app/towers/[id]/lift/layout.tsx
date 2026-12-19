import type { Viewport } from 'next';

import { DarkTheme } from '@/shared/components/layout/dark-theme';

export const viewport: Viewport = { themeColor: '#000000' };

/** 라이트 시안이 없어 시스템 설정과 관계없이 다크로 둔다. */
export default function Layout({ children }: LayoutProps<'/towers/[id]/lift'>) {
  return (
    <>
      <DarkTheme />
      {children}
    </>
  );
}
