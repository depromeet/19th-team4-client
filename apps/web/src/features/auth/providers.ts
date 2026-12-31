import type { LoginRequest } from '@moun/api/server';
import type { Route } from 'next';

import type { SocialProvider } from '@/shared/components/ui/social-login-button';

export type LoginProvider = {
  id: SocialProvider & Lowercase<LoginRequest['provider']>;
  /** 화면에 보여줄 제공자 이름 */
  name: string;
  path: Route;
};

export function getLoginProviders(): LoginProvider[] {
  return [{ id: 'kakao', name: '카카오', path: '/auth/kakao/login' }];
}
