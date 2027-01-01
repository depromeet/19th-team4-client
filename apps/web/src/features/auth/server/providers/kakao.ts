import { appOrigin } from '@/shared/server/app-origin';

import { createOAuthHandlers } from '../oauth';

export const { startLogin, startWithdrawal, finishLogin } = createOAuthHandlers((request) => {
  const clientId = process.env.NEXT_PUBLIC_KAKAO_REST_API_KEY;
  const callback = process.env.NEXT_PUBLIC_KAKAO_REDIRECT_URI;
  if (!clientId || !callback) return null;
  // state 쿠키는 로그인을 시작한 주소에만 있으므로 같은 주소의 콜백으로 돌아온다.
  const redirectUri = new URL(new URL(callback).pathname, appOrigin(request)).href;

  return {
    provider: 'KAKAO',
    method: 'GET',
    redirectUri,
    callbackParams: (request) => request.nextUrl.searchParams,
    authorize(state, entry) {
      const url = new URL('https://kauth.kakao.com/oauth/authorize');
      url.search = new URLSearchParams({
        client_id: clientId,
        redirect_uri: redirectUri,
        response_type: 'code',
        state,
      }).toString();
      if (entry === 'withdraw') url.searchParams.set('prompt', 'login');
      return url;
    },
  };
});
