import type { Route } from 'next';

import { SocialLoginButton } from '@/shared/components/ui/social-login-button';

import { KakaoLoginButton } from './kakao-login-button';

export function SocialLoginButtons({ returnTo }: { returnTo: Route }) {
  return (
    <div className="-mx-1 flex flex-col gap-2">
      <SocialLoginButton provider="naver" href={returnTo} />
      <KakaoLoginButton />
      <SocialLoginButton provider="apple" href={returnTo} />
    </div>
  );
}
