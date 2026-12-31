import { SocialLoginButtons } from '@/features/auth/containers/social-login-buttons';
import { FoundationSkeleton } from '@/features/stone/components/foundation-screen';
import { FoundationContainer } from '@/features/stone/containers/foundation-container';
import { ClientBoundary } from '@/shared/components/client-boundary';

// 주춧돌(stone)과 로그인(auth)은 서로 다른 기능이라 여기서 조립한다.
export default function Page() {
  return (
    <ClientBoundary fallback={<FoundationSkeleton />}>
      <FoundationContainer loginActions={<SocialLoginButtons entry="wish" />} />
    </ClientBoundary>
  );
}
