'use client';

import { useSearchParams } from 'next/navigation';
import { Suspense, useEffect, useState } from 'react';

import type { ReturnPath } from '@/shared/auth/return-path';
import { BottomActions } from '@/shared/components/layout/bottom-actions';
import { SheetToast } from '@/shared/components/ui/bottom-sheet';
import { SocialLoginButton } from '@/shared/components/ui/social-login-button';
import { Toast } from '@/shared/components/ui/toast';
import { useToast } from '@/shared/hooks/use-toast';
import { useUrlFlag } from '@/shared/hooks/use-url-flag';

import { OFFLINE_MESSAGE } from '../constants';
import { getLoginProviders, type LoginProvider } from '../providers';

type LoginProps = { entry: 'landing' | 'onboarding' | 'wish' } | { returnTo: ReturnPath };

const ERROR_MESSAGE = '로그인을 완료하지 못했어요. 다시 시도해 주세요.';

function loginParams(props: LoginProps) {
  // 메모리에만 있는 초안은 로그인 중 사라진다.
  if ('entry' in props && props.entry !== 'landing' && !sessionStorage.getItem('flow-draft'))
    throw new Error();
  return new URLSearchParams(props);
}

/** 시트에서는 어느 계정이 실패했는지 이름으로 알린다. */
function sheetErrorMessage(providerId: string | null) {
  const provider = getLoginProviders().find(({ id }) => id === providerId);
  return provider ? `${provider.name} 로그인에 실패했어요. 다시 시도해주세요` : ERROR_MESSAGE;
}

export function SocialLoginButtons(props: LoginProps) {
  const entry = 'entry' in props ? props.entry : 'login';
  const inSheet = entry === 'landing' || entry === 'onboarding';
  const [pending, setPending] = useState<LoginProvider['id'] | null>(null);
  const [failed, setFailed] = useState(false);
  const { toast, showToast } = useToast();
  const showFailure = (providerId: string | null) =>
    showToast(inSheet ? sheetErrorMessage(providerId) : ERROR_MESSAGE, 'error');
  useUrlFlag('loginError', showFailure, entry !== 'login');

  useEffect(() => {
    const reset = (event: PageTransitionEvent) => event.persisted && setPending(null);
    window.addEventListener('pageshow', reset);
    return () => window.removeEventListener('pageshow', reset);
  }, []);

  function start(provider: LoginProvider) {
    if (!provider.path) {
      showToast(`${provider.name} 로그인은 준비 중이에요`, 'default');
      return;
    }
    if (inSheet && !navigator.onLine) {
      showToast(OFFLINE_MESSAGE, 'offline');
      return;
    }
    setPending(provider.id);
    try {
      window.location.assign(provider.path + '?' + loginParams(props));
    } catch {
      setPending(null);
      if (entry === 'login') setFailed(true);
      else showFailure(provider.id);
    }
  }

  // 연동 전인 계정은 디자인에 있는 시트에서만 보여준다.
  const providers = getLoginProviders().filter(({ path }) => inSheet || path);
  const buttons = providers.map((provider) => (
    <SocialLoginButton
      key={provider.id}
      provider={provider.id}
      label={entry === 'login' ? `${provider.name} 로그인` : undefined}
      loading={pending === provider.id}
      disabled={pending !== null}
      onClick={() => start(provider)}
    />
  ));

  if (inSheet) {
    return (
      <div className="mt-auto flex flex-col gap-2 px-4 pt-10 pb-10">
        {buttons}
        {toast && (
          <SheetToast>
            <Toast variant={toast.variant}>{toast.message}</Toast>
          </SheetToast>
        )}
      </div>
    );
  }

  if (entry === 'wish') {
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
        <LoginError failed={failed} message={ERROR_MESSAGE} />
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
