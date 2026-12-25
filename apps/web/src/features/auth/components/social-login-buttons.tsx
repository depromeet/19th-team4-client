'use client';

import { useEffect, useState } from 'react';

import { SocialLoginButton, type SocialProvider } from '@/shared/components/ui/social-login-button';
import { Toast } from '@/shared/components/ui/toast';
import { useToast } from '@/shared/hooks/use-toast';

/** 로그인을 시작한 곳: 환영 화면의 기존 계정 로그인 또는 온보딩의 계정 선택 */
type LoginEntry = 'landing' | 'onboarding';

/** 서버 인증 엔드포인트로 이동한다. 온보딩 입력값을 저장하지 못하는 환경이면 던진다. */
function startKakaoLogin(entry: LoginEntry) {
  // 다녀오면 입력값이 사라지므로 온보딩에서는 저장된 초안이 있어야 한다.
  if (entry === 'onboarding' && !sessionStorage.getItem('flow-draft')) throw new Error();
  // eslint-disable-next-line @next/next/no-location-assign-relative-destination -- 카카오로 303 응답하는 인증 엔드포인트는 브라우저가 직접 열어야 한다.
  window.location.assign('/auth/kakao/login?entry=' + entry);
}

/** 아직 서버가 받지 않는 로그인. 연결되면 이 목록에서 뺀다. */
const UNSUPPORTED: Partial<Record<SocialProvider, string>> = {
  naver: '네이버 로그인은 준비 중이에요',
  apple: '애플 로그인은 준비 중이에요',
};

const PROVIDERS: readonly SocialProvider[] = ['naver', 'kakao', 'apple'];

/** 로그인 시트의 버튼 묶음 (Figma 02-1, 09). 누른 버튼만 '연결 중…'으로 두고 나머지는 막는다. */
export function SocialLoginButtons({ entry }: { entry: LoginEntry }) {
  const [pending, setPending] = useState(false);
  const { toast, showToast } = useToast();
  // 서버 콜백이 실패하면 loginError 를 붙여 돌려보낸다. 브라우저 경계 안에서만 그려지므로 주소를 바로 읽는다.
  const [failed, setFailed] = useState(() =>
    new URLSearchParams(window.location.search).has('loginError'),
  );

  // 새로고침하면 다시 뜨지 않도록 화면에 보인 뒤 주소에서 실패 표시를 뗀다.
  useEffect(() => {
    const url = new URL(window.location.href);
    if (!url.searchParams.has('loginError')) return;
    url.searchParams.delete('loginError');
    window.history.replaceState(window.history.state, '', url);
  }, []);
  useEffect(() => {
    if (!failed) return;
    const timer = setTimeout(() => setFailed(false), 3000);
    return () => clearTimeout(timer);
  }, [failed]);
  // 인증 화면에서 뒤로 가기로 돌아오면(bfcache) 연결 중 상태를 푼다.
  useEffect(() => {
    const reset = (event: PageTransitionEvent) => event.persisted && setPending(false);
    window.addEventListener('pageshow', reset);
    return () => window.removeEventListener('pageshow', reset);
  }, []);

  const start = (provider: SocialProvider) => {
    setFailed(false);
    const unsupported = UNSUPPORTED[provider];
    if (unsupported) {
      showToast(unsupported, 'default');
      return;
    }
    setPending(true);
    try {
      startKakaoLogin(entry);
    } catch {
      setPending(false);
      showToast('로그인 정보를 저장할 수 없어요. 브라우저 설정을 확인해주세요', 'error');
    }
  };

  return (
    // 아래 여백은 시안의 40px + 홈 인디케이터 34px
    <div className="relative mt-auto flex flex-col gap-2 px-4 pt-8 pb-18.5">
      {(toast || failed) && (
        <div className="absolute inset-x-4 bottom-full -mb-5">
          <Toast variant={toast?.variant ?? 'error'}>
            {toast?.message ?? '카카오 로그인에 실패했어요. 다시 시도해주세요'}
          </Toast>
        </div>
      )}
      {PROVIDERS.map((provider) => (
        <SocialLoginButton
          key={provider}
          provider={provider}
          loading={pending && provider === 'kakao'}
          disabled={pending}
          onClick={() => start(provider)}
        />
      ))}
    </div>
  );
}
