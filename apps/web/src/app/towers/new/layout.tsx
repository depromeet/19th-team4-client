import { LightTheme } from '@/shared/components/layout/dark-theme';
import { ShellBloom } from '@/shared/components/layout/mobile-shell';

/** 소원 입력 ~ 주춧돌. 다크 시안이 없어 라이트로 둔다. */
export default function Layout({ children }: LayoutProps<'/towers/new'>) {
  return (
    <>
      <LightTheme />
      <ShellBloom variant="none" />
      {children}
    </>
  );
}
