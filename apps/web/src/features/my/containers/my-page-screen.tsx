'use client';

import { useGetMyPage } from '@moun/api/server';
import * as m from 'motion/react-m';
import { parseAsStringLiteral, useQueryState } from 'nuqs';
import { type ReactNode, useState } from 'react';

import { BackButton } from '@/shared/components/back-button';
import { ClientBoundary } from '@/shared/components/client-boundary';
import { ScreenHeader } from '@/shared/components/layout/screen-header';
import { StateMessage, StateMessageButton } from '@/shared/components/state-message';
import { Skeleton } from '@/shared/components/ui/skeleton';
import { riseIn } from '@/shared/utils/motion';

import { WithdrawalLogin } from '../components/withdrawal-login';
import { AccountActionsContainer } from './account-actions-container';
import { AccountMenuContainer } from './account-menu-container';
import { NotificationSettingsContainer } from './notification-settings-container';
import { ProfileContainer } from './profile-container';

type MyPageProps = { loginAction: ReactNode };

export function MyPageScreen({ loginAction }: MyPageProps) {
  return (
    <ClientBoundary fallback={<Skeleton className="mt-14 h-40 max-w-none" />}>
      <MyPageContent loginAction={loginAction} />
    </ClientBoundary>
  );
}

function MyPageContent({ loginAction }: MyPageProps) {
  const [dialog, setDialog] = useQueryState('dialog', parseAsStringLiteral(['logout', 'withdraw']));
  const [expired, setExpired] = useState(false);
  const withdrawing = dialog === 'withdraw';
  const profile = useGetMyPage({
    query: { enabled: withdrawing && !expired, refetchOnMount: 'always' },
  });

  if (withdrawing) {
    if (expired || profile.error?.status === 401)
      return <WithdrawalLogin loginAction={loginAction} />;
    if (profile.isPending || profile.isFetching)
      return <StateMessage title="로그인 상태를 확인하고 있어요" />;
    if (profile.isError)
      return (
        <StateMessage
          role="alert"
          title="로그인 상태를 확인하지 못했어요"
          action={
            <StateMessageButton onClick={() => void profile.refetch()}>
              다시 시도
            </StateMessageButton>
          }
        />
      );
  }

  return (
    <main className="flex flex-1 flex-col">
      {/* Figma 25 Top Bar 에는 제목이 없다. 제목은 스크린리더에만 둔다. */}
      <h1 className="sr-only">마이페이지</h1>
      <ScreenHeader left={<BackButton fallback="/home" />} />
      <div className="flex flex-col gap-8 pt-6.5 pb-6">
        <ClientBoundary
          fallback={
            <div aria-busy aria-label="내 정보를 불러오는 중" className="flex flex-col gap-8">
              <div className="flex flex-col gap-2">
                <Skeleton className="h-7 w-20 rounded bg-background-card-strong" />
                <Skeleton className="w-32 rounded bg-background-card-strong" />
                <Skeleton className="w-48 rounded bg-background-card-strong" />
              </div>
              <Skeleton className="h-[82px] max-w-none rounded-16 bg-background-card-strong" />
            </div>
          }
        >
          <m.div {...riseIn(0)} className="flex flex-col gap-8">
            <ProfileContainer />
          </m.div>
        </ClientBoundary>
        <ClientBoundary
          fallback={<Skeleton className="h-40 max-w-none rounded-16 bg-background-card-strong" />}
        >
          <m.div {...riseIn(1)}>
            <NotificationSettingsContainer />
          </m.div>
        </ClientBoundary>
        <m.div {...riseIn(2)}>
          <AccountMenuContainer />
        </m.div>
        <m.div {...riseIn(3)}>
          <AccountActionsContainer
            dialog={dialog}
            onDialogChange={(next) => void setDialog(next, { history: next ? 'push' : 'replace' })}
            onSessionExpired={() => setExpired(true)}
          />
        </m.div>
      </div>
    </main>
  );
}
