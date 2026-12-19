import type { Viewport } from 'next';

import { DarkTheme } from '@/shared/components/layout/dark-theme';

export const viewport: Viewport = { themeColor: '#000000' };

/** 미션과 기록 화면은 라이트 시안이 없어 다크로 고정한다. */
export default function Layout({ children }: LayoutProps<'/missions'>) {
  return (
    <>
      <DarkTheme />
      {children}
    </>
  );
}
