import { returnPath } from '@/shared/auth/return-path';
import { BackButton } from '@/shared/components/back-button';
import { BottomActions } from '@/shared/components/layout/bottom-actions';
import { ShellBloom } from '@/shared/components/layout/mobile-shell';
import { ScreenHeader } from '@/shared/components/layout/screen-header';
import { IconLink } from '@/shared/components/ui/icon-button';
import { Stone } from '@/shared/components/ui/stone';

import { SocialLoginButtons } from './social-login-buttons';

export async function Login({ searchParams }: Pick<PageProps<'/login'>, 'searchParams'>) {
  const returnTo = returnPath.safeParse((await searchParams).returnTo).data ?? '/my';
  const withdrawing = returnTo === '/my?dialog=withdraw';
  return (
    <main className="flex flex-1 flex-col">
      <ShellBloom variant="calm-dark" />
      <ScreenHeader
        left={
          withdrawing ? (
            <IconLink icon="back" href="/terms/withdrawal" aria-label="계정 삭제 안내로 돌아가기" />
          ) : (
            <BackButton fallback="/" />
          )
        }
      />
      <div className="flex flex-1 flex-col items-center justify-center gap-3 py-10 text-center">
        <Stone type="foundation" className="mb-4 w-36" />
        <h1 className="text-title-lg text-label-strong">로그인이 필요해요</h1>
        <p className="text-body-md text-label-alternative">
          {withdrawing ? (
            <>
              탈퇴하려는 모운 계정으로 로그인해 주세요.
              <br />
              로그인 후 탈퇴 여부를 다시 확인해요.
            </>
          ) : (
            '로그인하면 마이페이지로 돌아가요.'
          )}
        </p>
      </div>
      <BottomActions>
        {withdrawing && (
          <p className="text-center text-body-sm text-label-alternative">
            가입한 적 없는 계정으로 로그인하면 새 계정이 만들어져요.
          </p>
        )}
        <SocialLoginButtons returnTo={returnTo} />
      </BottomActions>
    </main>
  );
}
