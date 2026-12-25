import { Landing } from '@/features/auth/containers/landing';
import { ShellBloom } from '@/shared/components/layout/mobile-shell';

export default function LandingPage() {
  return (
    <>
      <ShellBloom variant="calm" />
      <Landing />
    </>
  );
}
