'use client';

import type { Route } from 'next';
import { useSearchParams } from 'next/navigation';
import { Suspense, useState } from 'react';

import { Button } from '@/shared/components/ui/button';
import { SocialLoginButton } from '@/shared/components/ui/social-login-button';

/** 서버 인증 엔드포인트로 이동한다. 흐름 정보를 읽지 못하면 던진다. */
export function startKakaoLogin(entry: 'landing' | 'notify' | { returnTo: Route }) {
  const params = new URLSearchParams(typeof entry === 'string' ? { entry } : entry);
  if (entry === 'notify') {
    if (!sessionStorage.getItem('flow-draft')) throw new Error();
    const reading = new URLSearchParams(window.location.search).get('reading');
    if (reading) params.set('reading', reading);
  }
  // eslint-disable-next-line @next/next/no-location-assign-relative-destination -- 카카오로 303 응답하는 인증 엔드포인트는 브라우저가 직접 열어야 한다.
  window.location.assign('/auth/kakao/login?' + params.toString());
}

type KakaoLoginProps = { entry?: 'landing' | 'notify' } | { returnTo: Route };

export function KakaoLoginButton(props: KakaoLoginProps) {
  const entry = 'returnTo' in props ? props : (props.entry ?? 'notify');
  const [error, setError] = useState('');

  function start() {
    try {
      startKakaoLogin(entry);
    } catch {
      setError('로그인 정보를 확인할 수 없어요. 브라우저 설정을 확인해 주세요.');
    }
  }

  return (
    <>
      {entry === 'landing' ? (
        <Button variant="sub" className="h-12" onClick={start}>
          카카오 로그인
        </Button>
      ) : (
        <SocialLoginButton
          provider="kakao"
          label={typeof entry === 'object' ? '카카오 로그인' : undefined}
          onClick={start}
        />
      )}
      {error ? (
        <p role="alert">{error}</p>
      ) : (
        <Suspense fallback={null}>
          <LoginError />
        </Suspense>
      )}
    </>
  );
}

function LoginError() {
  const params = useSearchParams();
  return params?.has('loginError') ? (
    <p role="alert" className="text-center text-body-sm text-status-negative">
      카카오 로그인을 완료하지 못했어요. 다시 시도해 주세요.
    </p>
  ) : null;
}
