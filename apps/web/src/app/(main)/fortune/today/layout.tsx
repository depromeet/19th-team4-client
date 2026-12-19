import type { Viewport } from 'next';

import { BackButton } from '@/shared/components/back-button';
import { DarkTheme } from '@/shared/components/layout/dark-theme';
import { ScreenHeader } from '@/shared/components/layout/screen-header';

export const viewport: Viewport = { themeColor: '#000000' };

/** 상단 바는 로딩, 실패, 정상 상태가 같이 쓰도록 본문 경계 밖에 둔다. 라이트 시안이 없어 다크로 둔다. */
export default function Layout({ children }: LayoutProps<'/fortune/today'>) {
  return (
    <>
      <DarkTheme />
      <ScreenHeader left={<BackButton fallback="/home" />} />
      {children}
    </>
  );
}
