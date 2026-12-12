'use client';

import { useState } from 'react';

import { SocialLoginButton } from '@/shared/components/ui/social-login-button';

export function KakaoLoginButton() {
  const [error, setError] = useState('');

  function start() {
    const key = process.env.NEXT_PUBLIC_KAKAO_REST_API_KEY;
    const redirectUri = process.env.NEXT_PUBLIC_KAKAO_REDIRECT_URI;
    if (!key || !redirectUri) {
      setError('카카오 로그인 설정을 확인해 주세요.');
      return;
    }
    try {
      const state = crypto.randomUUID();
      sessionStorage.setItem(
        'kakao-oauth-state',
        JSON.stringify({
          state,
          createdAt: Date.now(),
          reading: new URLSearchParams(window.location.search).get('reading'),
        }),
      );
      if (sessionStorage.getItem('flow-draft') === null) throw new Error();
      const url = new URL('https://kauth.kakao.com/oauth/authorize');
      url.search = new URLSearchParams({
        client_id: key,
        redirect_uri: redirectUri,
        response_type: 'code',
        state,
      }).toString();
      window.location.assign(url.toString());
    } catch {
      setError('로그인 정보를 저장할 수 없어요. 브라우저 설정을 확인해 주세요.');
    }
  }

  return (
    <>
      <SocialLoginButton provider="kakao" onClick={start} />
      {error && <p role="alert">{error}</p>}
    </>
  );
}
