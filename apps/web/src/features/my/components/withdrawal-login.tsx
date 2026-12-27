import type { ReactNode } from 'react';

import { BottomActions } from '@/shared/components/layout/bottom-actions';
import { ScreenHeader } from '@/shared/components/layout/screen-header';
import { IconLink } from '@/shared/components/ui/icon-button';
import { Stone } from '@/shared/components/ui/stone';

export function WithdrawalLogin({ loginAction }: { loginAction: ReactNode }) {
  return (
    <main className="flex flex-1 flex-col">
      <ScreenHeader
        left={
          <IconLink icon="back" href="/terms/withdrawal" aria-label="계정 삭제 안내로 돌아가기" />
        }
      />
      <div className="flex flex-1 flex-col items-center justify-center gap-3 py-10 text-center">
        <Stone type="foundation" className="mb-4 w-36" />
        <h1 className="text-title-lg text-label-strong">로그인이 필요해요</h1>
        <p className="text-body-md text-label-alternative">
          탈퇴하려는 모운 계정으로 로그인해 주세요.
          <br />
          로그인 후 탈퇴 여부를 다시 확인해요.
        </p>
      </div>
      <BottomActions>
        <p className="text-center text-body-sm text-label-alternative">
          가입하지 않은 카카오 계정으로 로그인하면 새 계정이 만들어져요.
        </p>
        {loginAction}
      </BottomActions>
    </main>
  );
}
