'use client';

import { useGetMyPage } from '@moun/api/server';
import { useRouter, useSearchParams } from 'next/navigation';

import { TermsLayout } from '@/features/onboarding/components/terms-layout';
import { WithdrawalGuide } from '@/features/onboarding/components/withdrawal-guide';
import { ClientBoundary } from '@/shared/components/client-boundary';
import { Button } from '@/shared/components/ui/button';
import { SocialLoginButton } from '@/shared/components/ui/social-login-button';

export function Withdrawal() {
  return (
    <TermsLayout
      title="계정 삭제 안내"
      fallback="/"
      action={
        <ClientBoundary fallback={<Button loading>로그인 확인 중</Button>}>
          <WithdrawalAction />
        </ClientBoundary>
      }
    >
      <WithdrawalGuide />
    </TermsLayout>
  );
}

function WithdrawalAction() {
  const router = useRouter();
  const loginError = useSearchParams().get('loginError');
  const profile = useGetMyPage({ query: { retry: false, staleTime: 0 } });

  if (profile.isPending || profile.isFetching) return <Button loading>로그인 확인 중</Button>;
  if (profile.isSuccess)
    return <Button onClick={() => router.push('/my?dialog=withdraw')}>회원 탈퇴하기</Button>;
  if (profile.error.status !== 401)
    return <Button onClick={() => void profile.refetch()}>로그인 상태 다시 확인하기</Button>;

  return (
    <>
      {loginError && (
        <p role="alert" className="text-center text-body-sm text-status-negative">
          {loginError === 'unregistered'
            ? '가입된 계정을 찾을 수 없어요. 다른 카카오 계정으로 시도해 주세요.'
            : '카카오 로그인을 완료하지 못했어요. 다시 시도해 주세요.'}
        </p>
      )}
      <SocialLoginButton
        provider="kakao"
        label="카카오 로그인 후 탈퇴하기"
        onClick={() => {
          // eslint-disable-next-line @next/next/no-location-assign-relative-destination -- 카카오로 리다이렉트하는 인증 경로를 브라우저에서 연다.
          window.location.assign('/auth/kakao/login?entry=withdraw');
        }}
      />
    </>
  );
}
