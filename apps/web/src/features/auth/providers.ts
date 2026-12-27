import type { LoginRequest } from '@moun/api/server';
import type { Route } from 'next';

import type { SocialProvider } from '@/shared/components/ui/social-login-button';

type ProviderId = SocialProvider & Lowercase<LoginRequest['provider']>;

export const loginProviders = [
  { id: 'kakao', label: '카카오 로그인', path: '/auth/kakao/login' },
] as const satisfies readonly { id: ProviderId; label: string; path: Route }[];
