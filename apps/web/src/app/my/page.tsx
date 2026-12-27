import type { Metadata } from 'next';

import { KakaoLoginButton } from '@/features/auth/components/kakao-login-button';
import { MyPageScreen } from '@/features/my/containers/my-page-screen';

export const metadata: Metadata = { title: '마이페이지' };

export default function Page() {
  return <MyPageScreen loginAction={<KakaoLoginButton returnTo="/my?dialog=withdraw" />} />;
}
