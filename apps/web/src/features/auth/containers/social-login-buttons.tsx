'use client';

import { useSearchParams } from 'next/navigation';
import { Suspense, useEffect, useState } from 'react';

import type { ReturnPath } from '@/shared/auth/return-path';
import { BottomActions } from '@/shared/components/layout/bottom-actions';
import { Button } from '@/shared/components/ui/button';
import { SocialLoginButton } from '@/shared/components/ui/social-login-button';
import { Toast } from '@/shared/components/ui/toast';

import { loginProviders } from '../providers';

type LoginProps = { entry: 'landing' | 'notify' } | { returnTo: ReturnPath };
type Provider = (typeof loginProviders)[number];

function startLogin(provider: Provider, props: LoginProps) {
  const params = new URLSearchParams();
  if ('returnTo' in props) {
    params.set('returnTo', props.returnTo);
  } else {
    params.set('entry', props.entry);
    if (props.entry === 'notify') {
      if (!sessionStorage.getItem('flow-draft')) throw new Error();
      const reading = new URLSearchParams(window.location.search).get('reading');
      if (reading) params.set('reading', reading);
    }
  }
  window.location.assign(provider.path + '?' + params.toString());
}

const loginError = '로그인을 완료하지 못했어요. 다시 시도해 주세요.';

export function SocialLoginButtons(props: LoginProps) {
  const notify = 'entry' in props && props.entry === 'notify';
  const [pending, setPending] = useState<Provider['id'] | null>(null);
  // 알림 화면은 브라우저 경계 안에서 렌더링한다. 실패할 때마다 토스트를 3초간 표시한다.
  const [failures, setFailures] = useState(() =>
    notify && new URLSearchParams(window.location.search).has('loginError') ? 1 : 0,
  );

  useEffect(() => {
    if (!notify || !failures) return;
    const url = new URL(window.location.href);
    if (url.searchParams.has('loginError')) {
      url.searchParams.delete('loginError');
      window.history.replaceState(window.history.state, '', url);
    }
    const timer = setTimeout(() => setFailures(0), 3000);
    return () => clearTimeout(timer);
  }, [notify, failures]);

  useEffect(() => {
    const reset = (event: PageTransitionEvent) => event.persisted && setPending(null);
    window.addEventListener('pageshow', reset);
    return () => window.removeEventListener('pageshow', reset);
  }, []);

  function start(provider: Provider) {
    setPending(provider.id);
    try {
      startLogin(provider, props);
    } catch {
      setPending(null);
      setFailures((count) => count + 1);
    }
  }

  const buttons = loginProviders.map((provider) => {
    const actions = {
      loading: pending === provider.id,
      disabled: pending !== null,
      onClick: () => start(provider),
    };
    if ('entry' in props && props.entry === 'landing') {
      return (
        <Button key={provider.id} variant="sub" className="h-12" {...actions}>
          {provider.label}
        </Button>
      );
    }
    return (
      <SocialLoginButton
        key={provider.id}
        provider={provider.id}
        label={notify ? undefined : provider.label}
        {...actions}
      />
    );
  });

  if (notify) {
    return (
      <BottomActions
        overlay={
          failures > 0 && (
            <div className="translate-y-2">
              <Toast variant="error">{loginError}</Toast>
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
        <LoginError failed={failures > 0} />
      </Suspense>
    </>
  );
}

function LoginError({ failed }: { failed: boolean }) {
  const params = useSearchParams();
  return failed || params?.has('loginError') ? (
    <p role="alert" className="text-center text-body-sm text-status-negative">
      {loginError}
    </p>
  ) : null;
}
