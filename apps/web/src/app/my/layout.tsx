import type { Viewport } from 'next';

import { DarkTheme } from '@/shared/components/layout/dark-theme';
import { ShellBloom } from '@/shared/components/layout/mobile-shell';

export const viewport: Viewport = { themeColor: '#000000' };

/** 마이페이지와 하위 화면은 C 잔잔 배경 (Figma 25 `360:2413`). 라이트 시안이 없어 다크로 고정한다. */
export default function Layout({ children }: LayoutProps<'/my'>) {
  return (
    <>
      <DarkTheme />
      <ShellBloom variant="calm" />
      {children}
    </>
  );
}
