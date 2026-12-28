import { createOAuthHandlers } from '../oauth';

export const { startLogin, finishLogin } = createOAuthHandlers(() => {
  const clientId = process.env.NEXT_PUBLIC_KAKAO_REST_API_KEY;
  const redirectUri = process.env.NEXT_PUBLIC_KAKAO_REDIRECT_URI;
  if (!clientId || !redirectUri) return null;

  return {
    provider: 'KAKAO',
    method: 'GET',
    redirectUri,
    callbackParams: (request) => request.nextUrl.searchParams,
    authorize(state) {
      const url = new URL('https://kauth.kakao.com/oauth/authorize');
      url.search = new URLSearchParams({
        client_id: clientId,
        redirect_uri: redirectUri,
        response_type: 'code',
        state,
      }).toString();
      return url;
    },
  };
});
