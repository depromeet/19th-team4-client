import type { LoginRequest } from '@moun/api/server';
import type { Route } from 'next';

import type { SocialProvider } from '@/shared/components/ui/social-login-button';

export type LoginProvider = {
  id: SocialProvider & Lowercase<LoginRequest['provider']>;
  label: string;
  path: Route;
};

export function getLoginProviders(): LoginProvider[] {
  return [{ id: 'kakao', label: '카카오 로그인', path: '/auth/kakao/login' }];
}
