import { ShellBloom } from '@/shared/components/layout/mobile-shell';

/** 온보딩 화면은 잔잔한(calm) 블룸을 깐다 */
export default function OnboardingGroupLayout({ children }: LayoutProps<'/'>) {
  return (
    <>
      <ShellBloom variant="calm" />
      {children}
    </>
  );
}
