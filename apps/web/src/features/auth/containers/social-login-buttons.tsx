'use client';

import { useSearchParams } from 'next/navigation';
import { Suspense, useEffect, useEffectEvent, useState } from 'react';

import type { ReturnPath } from '@/shared/auth/return-path';
import { BottomActions } from '@/shared/components/layout/bottom-actions';
import { Button } from '@/shared/components/ui/button';
import { SocialLoginButton } from '@/shared/components/ui/social-login-button';
import { Toast } from '@/shared/components/ui/toast';
import { useToast } from '@/shared/hooks/use-toast';

import { loginProviders } from '../providers';

type LoginProps = { entry: 'landing' | 'notify' } | { returnTo: ReturnPath };
type Provider = (typeof loginProviders)[number];
const LOGIN_ERROR = '로그인을 완료하지 못했어요. 다시 시도해 주세요.';

function loginParams(props: LoginProps) {
  const params = new URLSearchParams(props);
  if ('entry' in props && props.entry === 'notify') {
    // 리다이렉트 뒤 복원할 초안이 저장되지 않았다면 현재 화면을 유지한다.
    if (!sessionStorage.getItem('flow-draft')) throw new Error();
    const reading = new URLSearchParams(window.location.search).get('reading');
    if (reading) params.set('reading', reading);
  }
  return params;
}

export function SocialLoginButtons(props: LoginProps) {
  const entry = 'entry' in props ? props.entry : 'login';
  const [pending, setPending] = useState<Provider | null>(null);
  const [failed, setFailed] = useState(false);
  const { toast, showToast } = useToast();
  const showLoginError = useEffectEvent(() => showToast(LOGIN_ERROR, 'error'));

  useEffect(() => {
    // 알림 화면에서는 새로고침해도 같은 오류를 다시 띄우지 않는다.
    if (entry !== 'notify') return;
    const url = new URL(window.location.href);
    if (!url.searchParams.has('loginError')) return;
    showLoginError();
    url.searchParams.delete('loginError');
    window.history.replaceState(window.history.state, '', url);
  }, [entry]);

  useEffect(() => {
    const reset = (event: PageTransitionEvent) => event.persisted && setPending(null);
    window.addEventListener('pageshow', reset);
    return () => window.removeEventListener('pageshow', reset);
  }, []);

  function start(provider: Provider) {
    setPending(provider);
    try {
      window.location.assign(provider.path + '?' + loginParams(props));
    } catch {
      setPending(null);
      if (entry === 'notify') showToast(LOGIN_ERROR, 'error');
      else setFailed(true);
    }
  }

  const buttons = loginProviders.map((provider) => {
    const { id, label } = provider;
    const actions = {
      loading: pending === provider,
      disabled: pending !== null,
      onClick: () => start(provider),
    };
    return entry === 'landing' ? (
      <Button key={id} variant="sub" className="h-12" {...actions}>
        {label}
      </Button>
    ) : (
      <SocialLoginButton
        key={id}
        provider={id}
        label={entry === 'notify' ? undefined : label}
        {...actions}
      />
    );
  });

  if (entry === 'notify') {
    return (
      <BottomActions
        overlay={
          toast && (
            <div className="translate-y-2">
              <Toast variant={toast.variant}>{toast.message}</Toast>
            </div>
          )
        }
      >
        <div className="-mx-1 mb-2 flex flex-col gap-2">{buttons}</div>
      </BottomActions>
    );
  }

  return (
    <>
      {buttons}
      <Suspense fallback={null}>
        <LoginError failed={failed} />
      </Suspense>
    </>
  );
}

function LoginError({ failed }: { failed: boolean }) {
  const params = useSearchParams();
  return failed || params?.has('loginError') ? (
    <p role="alert" className="text-center text-body-sm text-status-negative">
      {LOGIN_ERROR}
    </p>
  ) : null;
}
