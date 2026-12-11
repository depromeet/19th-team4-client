'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';

type Tokens = { accessToken: string; refreshToken: string };
type Onboarding = { hasSajuProfile: boolean; hasActiveWish: boolean };

type Status = 'loading' | 'complete' | 'ordinary';

function notifyHref(reading: string) {
  return reading
    ? (`/towers/new/notify?${new URLSearchParams({ reading })}` as const)
    : '/towers/new/notify';
}

async function processCallback(onReading: (reading: string) => void): Promise<Status> {
  const params = new URLSearchParams(window.location.search);
  const code = params.get('code');
  const state = params.get('state');
  const providerError = params.get('error');
  if (!['code', 'state', 'error'].some((key) => params.has(key))) {
    return window.history.state?.kakaoComplete && sessionStorage.getItem('auth-tokens')
      ? 'complete'
      : 'ordinary';
  }
  window.history.replaceState(window.history.state, '', window.location.pathname);

  const saved = sessionStorage.getItem('kakao-oauth-state');
  sessionStorage.removeItem('kakao-oauth-state');
  const expected: unknown = saved ? JSON.parse(saved) : null;
  const reading =
    expected &&
    typeof expected === 'object' &&
    'reading' in expected &&
    typeof expected.reading === 'string'
      ? expected.reading
      : '';
  onReading(reading);
  if (providerError) throw new Error('카카오 로그인이 취소되었어요. 다시 시도해 주세요.');
  if (!saved || !code || !state) throw new Error('로그인 요청이 만료되었어요. 다시 시도해 주세요.');
  if (
    !expected ||
    typeof expected !== 'object' ||
    !('state' in expected) ||
    !('createdAt' in expected) ||
    expected.state !== state ||
    typeof expected.createdAt !== 'number' ||
    Date.now() - expected.createdAt > 600_000 ||
    Date.now() < expected.createdAt
  ) {
    throw new Error('로그인 요청을 확인할 수 없어요. 다시 시도해 주세요.');
  }

  const base = process.env.NEXT_PUBLIC_AUTH_API_BASE_URL;
  const redirectUri = process.env.NEXT_PUBLIC_KAKAO_REDIRECT_URI;
  if (!base || !redirectUri) throw new Error('로그인 서버 설정을 확인해 주세요.');
  const login = await fetch(`${base}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ provider: 'KAKAO', code, redirectUri, state }),
  });
  if (!login.ok) throw new Error('로그인에 실패했어요. 다시 시도해 주세요.');
  const result: { data?: Partial<Tokens> } = await login.json();
  const { accessToken, refreshToken } = result.data ?? {};
  if (!accessToken || !refreshToken) throw new Error('로그인 응답을 확인할 수 없어요.');
  try {
    const response = await fetch(base + '/me/onboarding', {
      headers: { Authorization: 'Bearer ' + accessToken },
    });
    if (!response.ok) throw new Error();
    const { data }: { data?: Onboarding } = await response.json();
    if (typeof data?.hasSajuProfile !== 'boolean' || typeof data.hasActiveWish !== 'boolean')
      throw new Error();
    sessionStorage.setItem('onboarding-status', JSON.stringify(data));
    sessionStorage.setItem('auth-tokens', JSON.stringify({ accessToken, refreshToken }));
  } catch {
    sessionStorage.removeItem('auth-tokens');
    sessionStorage.removeItem('onboarding-status');
    window.location.replace(notifyHref(reading));
    return 'loading';
  }
  window.history.replaceState({ ...window.history.state, kakaoComplete: true }, '');
  return 'complete';
}

export function KakaoCallbackContainer() {
  const [reading, setReading] = useState('');
  const [error, setError] = useState('');
  const [status, setStatus] = useState<Status>('loading');
  const processing = useRef<Promise<Status> | null>(null);
  useEffect(() => {
    processing.current ??= processCallback(setReading);
    void processing.current
      .then(setStatus)
      .catch((cause: unknown) =>
        setError(cause instanceof Error ? cause.message : '로그인에 실패했어요.'),
      );
  }, []);

  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-4">
      {error ? (
        <>
          <p role="alert">{error}</p>
          <Link href={notifyHref(reading)} className="underline">
            돌아가서 다시 시도하기
          </Link>
        </>
      ) : (
        <p>
          {status === 'ordinary'
            ? '주춧돌 생성'
            : status === 'complete'
              ? '로그인이 완료되었어요.'
              : '로그인 정보를 확인하고 있어요.'}
        </p>
      )}
    </main>
  );
}
