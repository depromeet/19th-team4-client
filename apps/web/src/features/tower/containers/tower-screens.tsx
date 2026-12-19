import type { ReactNode } from 'react';

import { BrowserBoundary, ClientBoundary } from '@/shared/components/client-boundary';
import { ShellBloom } from '@/shared/components/layout/mobile-shell';
import { ScreenHeader } from '@/shared/components/layout/screen-header';
import { Skeleton } from '@/shared/components/ui/skeleton';
import { WishEnterTransition } from '@/shared/components/wish-transition';

import { TowerIntro } from '../components/tower-intro';
import { WishTitle } from '../components/wish-title';
import type { TowerSearchParams } from '../hooks/use-saju-request-key';
import { CustomWishContainer } from './custom-wish-container';
import { IntroAdvance } from './intro-advance';
import { NotifyContainer } from './notify-container';
import { TowerBackButton } from './tower-nav-buttons';
import { WishSelectContainer } from './wish-select-container';

type ScreenProps = { searchParams: TowerSearchParams };

/** 추천 목록(3개) 자리 스켈레톤 */
const SUGGESTIONS_FALLBACK = (
  <div aria-busy aria-label="추천 소원을 불러오는 중" className="contents">
    {Array.from({ length: 3 }, (_, index) => (
      <Skeleton key={index} className="h-14 max-w-none rounded-16" />
    ))}
  </div>
);

const LIST_FALLBACK = (
  <div aria-busy aria-label="불러오는 중" className="mt-[34px] flex flex-col gap-2.5">
    <Skeleton className="mb-0.5 w-40 rounded bg-background-card-strong" />
    {SUGGESTIONS_FALLBACK}
    <Skeleton className="h-14 max-w-none rounded-16" />
  </div>
);

/** 09, 09-1, 10 의 공통 틀: 잔잔한 배경과 뒤로 가기 */
function Screen({ back, children }: { back: ReactNode; children: ReactNode }) {
  return (
    <main className="flex flex-1 flex-col">
      <ShellBloom variant="calm" />
      <ScreenHeader left={back} />
      {children}
    </main>
  );
}

const WISH_TITLE = '이 돌탑에\n어떤 소원을 담을까요?';

/** 08 돌탑 소개. 본문은 정적 셸에 두고, 이동만 브라우저에서 붙인다. */
export function TowerIntroScreen({ searchParams }: ScreenProps) {
  return (
    <WishEnterTransition>
      <main className="relative flex flex-1 flex-col">
        <BrowserBoundary fallback={null}>
          <IntroAdvance searchParams={searchParams} />
        </BrowserBoundary>
        <TowerIntro />
      </main>
    </WishEnterTransition>
  );
}

/** 09 소원 선택 */
export function WishSelectScreen({ searchParams }: ScreenProps) {
  return (
    <Screen back={<TowerBack searchParams={searchParams} fallback="result" />}>
      <div className="mt-12">
        <WishTitle>{WISH_TITLE}</WishTitle>
      </div>
      <ClientBoundary fallback={LIST_FALLBACK}>
        <WishSelectContainer searchParams={searchParams} fallback={SUGGESTIONS_FALLBACK} />
      </ClientBoundary>
    </Screen>
  );
}

/** 09-1 소원 직접 입력 */
export function CustomWishScreen({ searchParams }: ScreenProps) {
  return (
    <Screen back={<TowerBack searchParams={searchParams} />}>
      <div className="mt-[46px] flex flex-col gap-4">
        <WishTitle>{WISH_TITLE}</WishTitle>
        <p className="text-body-sm text-label-alternative">
          소원은 하나만 빌 수 있어요. 가장 간절한 걸로!
        </p>
      </div>
      <BrowserBoundary fallback={null}>
        <CustomWishContainer searchParams={searchParams} />
      </BrowserBoundary>
    </Screen>
  );
}

/** 10 알림 안내 · 로그인 */
export function NotifyScreen({
  searchParams,
  loginActions,
}: ScreenProps & { loginActions: ReactNode }) {
  return (
    <Screen back={<TowerBack searchParams={searchParams} />}>
      <div className="mt-8">
        <WishTitle>{'소원을 잊지 않도록\n하루 두 번 찾아갈게요'}</WishTitle>
      </div>
      <BrowserBoundary fallback={null}>
        <NotifyContainer searchParams={searchParams} loginActions={loginActions} />
      </BrowserBoundary>
    </Screen>
  );
}

function TowerBack({ searchParams, fallback }: ScreenProps & { fallback?: 'wish' | 'result' }) {
  return (
    <BrowserBoundary fallback={<div className="size-11" />}>
      <TowerBackButton searchParams={searchParams} fallback={fallback} />
    </BrowserBoundary>
  );
}
