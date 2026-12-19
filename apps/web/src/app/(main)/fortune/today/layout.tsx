import { BackButton } from '@/shared/components/back-button';
import { ShellBloom } from '@/shared/components/layout/mobile-shell';
import { ScreenHeader } from '@/shared/components/layout/screen-header';

/** 상단 바는 로딩, 실패, 정상 상태가 같이 쓰도록 본문 경계 밖에 둔다. */
export default function Layout({ children }: LayoutProps<'/fortune/today'>) {
  return (
    <>
      <ShellBloom variant="peach-dark" />
      <ScreenHeader left={<BackButton fallback="/home" />} />
      {children}
    </>
  );
}
