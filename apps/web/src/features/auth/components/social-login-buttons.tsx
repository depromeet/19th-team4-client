import type { Route } from 'next';

import { SocialLoginButton } from '@/shared/components/ui/social-login-button';

/**
 * OAuth 연동 전까지는 로그인 없이 다음 화면으로 이동한다.
 */
export function SocialLoginButtons({ returnTo }: { returnTo: Route }) {
  return (
    <div className="-mx-1 flex flex-col gap-2">
      <SocialLoginButton provider="naver" href={returnTo} />
      <SocialLoginButton provider="kakao" href={returnTo} />
      <SocialLoginButton provider="apple" href={returnTo} />
    </div>
  );
}
