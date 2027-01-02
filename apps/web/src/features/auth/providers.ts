import type { Route } from 'next';

import type { SocialProvider } from '@/shared/components/ui/social-login-button';

export type LoginProvider = {
  id: SocialProvider;
  /** 화면에 보여줄 제공자 이름 */
  name: string;
  /** 로그인을 시작하는 주소. 아직 연동하지 않았으면 없다 */
  path?: Route;
};

// TODO: 서버가 네이버·애플 로그인을 지원하면 path 를 연결한다.
export function getLoginProviders(): LoginProvider[] {
  return [
    { id: 'naver', name: '네이버' },
    { id: 'kakao', name: '카카오', path: '/auth/kakao/login' },
    { id: 'apple', name: '애플' },
  ];
}
