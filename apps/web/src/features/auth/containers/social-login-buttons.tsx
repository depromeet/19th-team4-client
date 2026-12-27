'use client';

import { useSearchParams } from 'next/navigation';
import { Suspense, useEffect, useEffectEvent, useState } from 'react';

import type { ReturnPath } from '@/shared/auth/return-path';
import { BottomActions } from '@/shared/components/layout/bottom-actions';
import { Button } from '@/shared/components/ui/button';
import { SocialLoginButton } from '@/shared/components/ui/social-login-button';
import { Toast } from '@/shared/components/ui/toast';
import { useToast } from '@/shared/hooks/use-toast';

import { getLoginProviders, type LoginProvider } from '../providers';

type LoginProps = { entry: 'landing' | 'notify' } | { returnTo: ReturnPath };

function loginParams(props: LoginProps) {
  const params = new URLSearchParams(props);
  if ('entry' in props && props.entry === 'notify') {
    // 메모리에만 있는 초안은 로그인 중 사라진다.
    if (!sessionStorage.getItem('flow-draft')) throw new Error();
    const reading = new URLSearchParams(window.location.search).get('reading');
    if (reading) params.set('reading', reading);
  }
  return params;
}

export function SocialLoginButtons(props: LoginProps) {
  const errorMessage = '로그인을 완료하지 못했어요. 다시 시도해 주세요.';
  const entry = 'entry' in props ? props.entry : 'login';
  const [pending, setPending] = useState<LoginProvider['id'] | null>(null);
  const [failed, setFailed] = useState(false);
  const { toast, showToast } = useToast();
  const showLoginError = useEffectEvent(() => showToast(errorMessage, 'error'));

  useEffect(() => {
    if (entry !== 'notify') return;
    const url = new URL(window.location.href);
    if (!url.searchParams.has('loginError')) return;
    showLoginError();
    // 새로고침 시 토스트가 반복되지 않게 한다.
    url.searchParams.delete('loginError');
    window.history.replaceState(window.history.state, '', url);
  }, [entry]);

  useEffect(() => {
    const reset = (event: PageTransitionEvent) => event.persisted && setPending(null);
    window.addEventListener('pageshow', reset);
    return () => window.removeEventListener('pageshow', reset);
  }, []);

  function start(provider: LoginProvider) {
    setPending(provider.id);
    try {
      window.location.assign(provider.path + '?' + loginParams(props));
    } catch {
      setPending(null);
      if (entry === 'notify') showToast(errorMessage, 'error');
      else setFailed(true);
    }
  }

  const buttons = getLoginProviders().map((provider) => {
    const { id, label } = provider;
    const actions = {
      loading: pending === id,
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
        <LoginError failed={failed} message={errorMessage} />
      </Suspense>
    </>
  );
}

function LoginError({ failed, message }: { failed: boolean; message: string }) {
  const params = useSearchParams();
  return failed || params?.has('loginError') ? (
    <p role="alert" className="text-center text-body-sm text-status-negative">
      {message}
    </p>
  ) : null;
}
