'use client';

import { useRouter, useSearchParams } from 'next/navigation';

import { SocialLoginButtons } from '@/features/auth/components/social-login-buttons';
import { BottomSheet } from '@/shared/components/bottom-sheet';

/** 02-1 기존 계정 로그인 시트. 주소에 ?login 이 있으면 열려, 로그인에 실패해 돌아와도 그대로 보인다. */
export function LoginSheet() {
  const router = useRouter();
  const open = useSearchParams().has('login');
  return (
    <BottomSheet
      open={open}
      onClose={() => router.replace('/', { scroll: false })}
      title="기존 계정으로 로그인하기"
      description="이전에 연결한 SNS 계정을 선택해 주세요"
    >
      <SocialLoginButtons entry="landing" />
    </BottomSheet>
  );
}
