import * as m from 'motion/react-m';

import { BackButton } from '@/shared/components/back-button';
import { ClientBoundary } from '@/shared/components/client-boundary';
import { ScreenHeader } from '@/shared/components/layout/screen-header';
import { Skeleton } from '@/shared/components/ui/skeleton';
import { riseIn } from '@/shared/utils/motion';

import { AccountActionsContainer } from './account-actions-container';
import { AccountMenuContainer } from './account-menu-container';
import { NotificationSettingsContainer } from './notification-settings-container';
import { ProfileContainer } from './profile-container';
import { SajuSavedToast } from './saju-saved-toast';

export function MyPageScreen() {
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
        <ClientBoundary fallback={null}>
          <m.div {...riseIn(3)}>
            <AccountActionsContainer />
          </m.div>
        </ClientBoundary>
      </div>
      <SajuSavedToast />
    </main>
  );
}
