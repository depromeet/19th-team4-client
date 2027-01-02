'use client';

import { useSearchParams } from 'next/navigation';
import type { ReactNode } from 'react';

import { BottomSheet } from '@/shared/components/ui/bottom-sheet';
import { Button } from '@/shared/components/ui/button';
import { useSheetRoute } from '@/shared/hooks/use-sheet-route';

/** 이미 계정이 있을 때 여는 로그인 시트 (?sheet=login) */
export function LandingLogin({ children }: { children: ReactNode }) {
  const searchParams = useSearchParams();
  const { openSheet, closeSheet } = useSheetRoute('/');
  return (
    <>
      <Button variant="sub" onClick={() => openSheet('/?sheet=login')}>
        이미 계정이 있어요
      </Button>
      <BottomSheet
        open={searchParams.get('sheet') === 'login'}
        onClose={closeSheet}
        title="기존 계정으로 로그인하기"
        description="이전에 연결한 SNS 계정을 선택해 주세요"
      >
        {children}
      </BottomSheet>
    </>
  );
}
