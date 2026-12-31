import type { Route } from 'next';

import { BackButton } from '@/shared/components/back-button';
import { ClientBoundary } from '@/shared/components/client-boundary';
import { ScreenHeader } from '@/shared/components/layout/screen-header';
import { Skeleton } from '@/shared/components/ui/skeleton';
import { WishEnterTransition } from '@/shared/components/wish-transition';

import type { TowerSearchParams } from '../hooks/use-saju-request-key';
import { WishContainer } from './wish-container';

// 결과 주소는 동적 라우트(/saju/[id])라 타입을 맞춘다.
const RESULT_HREF = '/saju/result' as Route;

const TITLE = (
  <div className="mt-5 flex flex-col gap-3.5">
    <h1 className="text-headline whitespace-pre-line">
      {'이제 소원을 담을\n돌탑을 만들어볼까요?'}
    </h1>
    <p className="text-body-lg whitespace-pre-line text-label-assistive">
      {'매일 필요한 기운을 채우는 실천이\n하나의 돌이 되어 쌓일 거예요'}
    </p>
  </div>
);

const SUGGESTIONS_FALLBACK = (
  <div aria-busy aria-label="추천 소원을 불러오는 중" className="contents">
    <Skeleton className="h-11.5 w-55 max-w-none shrink-0" />
    <Skeleton className="h-11.5 w-50 max-w-none shrink-0" />
  </div>
);

/** 12 소원 입력. 결과 화면과 잇는 방식은 아직 정해지지 않아 주소(/towers/new)만 정해 둔다. */
export function WishScreen({ searchParams }: { searchParams: TowerSearchParams }) {
  return (
    <WishEnterTransition>
      <main className="flex flex-1 flex-col">
        <ScreenHeader className="-mx-2" left={<BackButton fallback={RESULT_HREF} />} />
        <ClientBoundary fallback={TITLE}>
          <WishContainer
            searchParams={searchParams}
            title={TITLE}
            suggestionsFallback={SUGGESTIONS_FALLBACK}
          />
        </ClientBoundary>
      </main>
    </WishEnterTransition>
  );
}
