import { ClientBoundary } from '@/shared/components/client-boundary';
import { TodayFortuneSkeleton } from '@/features/fortune/components/today-fortune-skeleton';
import { TodayFortuneContainer } from '@/features/fortune/containers/today-fortune-container';
import { TodayFortuneError } from '@/features/fortune/containers/today-fortune-error';

/** 13. 운세 상세. 로그인 토큰은 브라우저에만 있어 클라이언트에서 조회한다 */
export function TodayFortuneScreen() {
  return (
    <ClientBoundary fallback={<TodayFortuneSkeleton />} errorFallback={TodayFortuneError}>
      <TodayFortuneContainer />
    </ClientBoundary>
  );
}
