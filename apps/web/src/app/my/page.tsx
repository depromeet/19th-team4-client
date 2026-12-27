import type { Metadata } from 'next';

import { SocialLoginButtons } from '@/features/auth/containers/social-login-buttons';
import { MyPageScreen } from '@/features/my/containers/my-page-screen';

export const metadata: Metadata = { title: '마이페이지' };

export default function Page() {
  return <MyPageScreen loginAction={<SocialLoginButtons returnTo="/my?dialog=withdraw" />} />;
}
