import { BottomActions } from '@/shared/components/layout/bottom-actions';
import { Button } from '@/shared/components/ui/button';
import { FortuneHeader } from '@/features/fortune/components/fortune-header';
import { Skeleton } from '@/shared/components/ui/skeleton';

/** 32 · A · 운세 로딩 중 (Figma `354:2188`) */
export function TodayFortuneSkeleton() {
  return (
    <div aria-busy aria-label="오늘의 운세를 불러오는 중" className="flex flex-1 flex-col">
      <FortuneHeader />

      <div className="mt-3 flex flex-col gap-4">
        <Skeleton className="w-50" />
        <Skeleton className="w-75 max-w-none" />
      </div>

      <div className="mt-6 flex flex-col gap-4">
        <Skeleton variant="card" />
        <Skeleton variant="card" />
        <Skeleton variant="card" />
      </div>

      <BottomActions>
        <Button disabled>오늘의 개운법 보기</Button>
      </BottomActions>
    </div>
  );
}
