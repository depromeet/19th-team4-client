import { ShellBloom } from '@/shared/components/layout/mobile-shell';

/** 소원 입력 ~ 주춧돌은 홈과 같은 C 잔잔 배경 (Figma 12) */
export default function Layout({ children }: LayoutProps<'/towers/new'>) {
  return (
    <>
      <ShellBloom variant="calm" />
      {children}
    </>
  );
}
