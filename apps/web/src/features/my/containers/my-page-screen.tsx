import * as m from 'motion/react-m';

import { BackButton } from '@/shared/components/back-button';
import { BrowserBoundary, ClientBoundary } from '@/shared/components/client-boundary';
import { ScreenHeader } from '@/shared/components/layout/screen-header';
import { riseIn } from '@/shared/utils/motion';

import { AccountActionsContainer } from './account-actions-container';
import { AccountMenuContainer } from './account-menu-container';
import { NotificationSettingsContainer } from './notification-settings-container';
import { ProfileContainer } from './profile-container';

const Pulse = ({ className }: { className: string }) => (
  <div className={`animate-pulse bg-surface-card-strong motion-reduce:animate-none ${className}`} />
);

export function MyPageScreen() {
  return (
    <main className="flex flex-1 flex-col">
      <div className="relative">
        <ScreenHeader left={<BackButton fallback="/" />} />
        <h1 className="pointer-events-none absolute inset-0 flex items-center justify-center text-title-md font-bold">
          마이
        </h1>
      </div>
      <div className="flex flex-col gap-8 pt-4 pb-6">
        <ClientBoundary
          fallback={
            <div aria-busy aria-label="내 정보를 불러오는 중" className="flex flex-col gap-8">
              <div className="flex flex-col gap-2">
                <Pulse className="h-7 w-20 rounded" />
                <Pulse className="h-4 w-32 rounded" />
                <Pulse className="h-4 w-48 rounded" />
              </div>
              <Pulse className="h-[82px] rounded-16" />
            </div>
          }
        >
          <m.div {...riseIn(0)} className="flex flex-col gap-8">
            <ProfileContainer />
          </m.div>
        </ClientBoundary>
        <ClientBoundary fallback={<Pulse className="h-40 rounded-16" />}>
          <m.div {...riseIn(1)}>
            <NotificationSettingsContainer />
          </m.div>
        </ClientBoundary>
        <ClientBoundary fallback={<Pulse className="h-56 rounded-16" />}>
          <m.div {...riseIn(2)}>
            <AccountMenuContainer />
          </m.div>
        </ClientBoundary>
        <BrowserBoundary fallback={null}>
          <m.div {...riseIn(3)}>
            <AccountActionsContainer />
          </m.div>
        </BrowserBoundary>
      </div>
    </main>
  );
}
