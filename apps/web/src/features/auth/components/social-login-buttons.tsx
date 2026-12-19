'use client';

import type { Route } from 'next';
import { useEffect, useState } from 'react';

import { BottomActions } from '@/shared/components/layout/bottom-actions';
import { SocialLoginButton } from '@/shared/components/ui/social-login-button';
import { Toast } from '@/shared/components/ui/toast';

import { startKakaoLogin } from './kakao-login-button';

/** 29 소셜 로그인 버튼. 누른 버튼만 '연결 중…'으로 두고 나머지는 막는다 (Figma 29 A 상태). */
export function SocialLoginButtons({ returnTo }: { returnTo: Route }) {
  const [kakaoPending, setKakaoPending] = useState(false);
  // 실패를 알린 시각. 다시 실패하면 값이 바뀌어 Toast 를 3초 더 보여 준다.
  // 브라우저 경계 안에서만 그려지므로 주소를 바로 읽는다. (서버 콜백이 실패하면 loginError 를 붙인다)
  const [failedAt, setFailedAt] = useState(() =>
    new URLSearchParams(window.location.search).has('loginError') ? Date.now() : 0,
  );

  // 새로고침하면 다시 뜨지 않도록 화면에 보인 뒤 주소에서 실패 표시를 뗀다.
  useEffect(() => {
    const url = new URL(window.location.href);
    if (!url.searchParams.has('loginError')) return;
    url.searchParams.delete('loginError');
    window.history.replaceState(window.history.state, '', url);
  }, []);
  useEffect(() => {
    if (!failedAt) return;
    const timer = setTimeout(() => setFailedAt(0), 3000);
    return () => clearTimeout(timer);
  }, [failedAt]);
  // 인증 화면에서 뒤로 가기로 돌아오면(bfcache) 연결 중 상태를 푼다.
  useEffect(() => {
    const reset = (event: PageTransitionEvent) => event.persisted && setKakaoPending(false);
    window.addEventListener('pageshow', reset);
    return () => window.removeEventListener('pageshow', reset);
  }, []);

  return (
    <BottomActions
      overlay={
        // Figma 29(360:4790): 버튼 위 12px. 공용 위치(위 여백 8px 포함 20px)에서 8px 내린다.
        failedAt > 0 && (
          <div className="translate-y-2">
            <Toast variant="error">카카오 로그인에 실패했어요. 다시 시도해주세요</Toast>
          </div>
        )
      }
    >
      {/* Figma 29: 버튼 묶음 아래 42px (홈 인디케이터 34px + 8px) */}
      <div className="-mx-1 mb-2 flex flex-col gap-2">
        <SocialLoginButton provider="naver" href={returnTo} disabled={kakaoPending} />
        <SocialLoginButton
          provider="kakao"
          loading={kakaoPending}
          onClick={() => {
            setKakaoPending(true);
            try {
              startKakaoLogin('notify');
            } catch {
              setKakaoPending(false);
              setFailedAt(Date.now());
            }
          }}
        />
        <SocialLoginButton provider="apple" href={returnTo} disabled={kakaoPending} />
      </div>
    </BottomActions>
  );
}
