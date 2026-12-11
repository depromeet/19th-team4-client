import { ShellBloom } from '@/shared/components/layout/mobile-shell';

/** 마이페이지와 하위 화면은 블룸 없이 검정 바탕 (Figma 25) */
export default function Layout({ children }: LayoutProps<'/my'>) {
  return (
    <>
      <ShellBloom variant="none" />
      {children}
    </>
  );
}
