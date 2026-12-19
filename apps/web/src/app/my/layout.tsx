import { ShellBloom } from '@/shared/components/layout/mobile-shell';

/** 마이페이지와 하위 화면은 C 잔잔 배경 (Figma 25 `360:2413`). 라이트에서는 흰 바탕이다. */
export default function Layout({ children }: LayoutProps<'/my'>) {
  return (
    <>
      <ShellBloom variant="calm-dark" />
      {children}
    </>
  );
}
