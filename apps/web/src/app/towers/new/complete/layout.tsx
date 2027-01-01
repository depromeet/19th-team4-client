import { ShellBloom } from '@/shared/components/layout/mobile-shell';

/** 30 주춧돌 완성은 A 코발트 블룸 배경 (Figma 30) */
export default function Layout({ children }: LayoutProps<'/towers/new/complete'>) {
  return (
    <>
      <ShellBloom variant="cobalt" />
      {children}
    </>
  );
}
