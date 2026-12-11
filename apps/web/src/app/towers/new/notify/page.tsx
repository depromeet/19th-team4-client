import type { Metadata } from 'next';

import { SocialLoginButtons } from '@/features/auth/components/social-login-buttons';
import { NotifyScreen } from '@/features/tower/containers/tower-screens';

export const metadata: Metadata = { title: '알림 안내' };

// 알림 안내(tower)와 로그인(auth)은 서로 다른 기능이라 여기서 조립한다.
export default function Page({ searchParams }: PageProps<'/towers/new/notify'>) {
  return (
    <NotifyScreen
      searchParams={searchParams}
      loginActions={<SocialLoginButtons returnTo="/towers/new/complete" />}
    />
  );
}
