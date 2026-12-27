import type { LoginRequest } from '@moun/api/server';
import type { Route } from 'next';

import type { SocialProvider } from '@/shared/components/ui/social-login-button';

type ProviderId = SocialProvider & Lowercase<LoginRequest['provider']>;

// 서버 명세와 로그인 라우트가 준비된 제공자만 모든 로그인 화면에 노출한다.
export const loginProviders = [
  { id: 'kakao', label: '카카오 로그인', path: '/auth/kakao/login' },
] as const satisfies readonly { id: ProviderId; label: string; path: Route }[];
