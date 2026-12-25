import { Landing } from '@/features/auth/containers/landing';
import { LightTheme } from '@/shared/components/layout/dark-theme';
import { ShellBloom } from '@/shared/components/layout/mobile-shell';

export default function LandingPage() {
  return (
    <>
      {/* 다크 시안이 없어 라이트로 둔다. */}
      <LightTheme />
      <ShellBloom variant="none" />
      <Landing />
    </>
  );
}
