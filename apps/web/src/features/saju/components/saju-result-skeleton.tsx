import { Stone } from '@/shared/components/ui/stone';
import { Skeleton } from '@/shared/components/ui/skeleton';

/** 결과를 불러오는 동안 보여주는 첫 화면 모양 */
export function SajuResultSkeleton() {
  return (
    <div
      aria-busy
      aria-label="사주 결과를 불러오는 중"
      className="flex flex-col items-center gap-6 pt-[34px]"
    >
      <Stone type="gemLarge" className="w-[171px] opacity-60" />
      <div className="flex w-full flex-col items-center gap-3">
        <Skeleton className="w-24 rounded bg-background-card-strong" />
        <Skeleton className="h-8 w-56 max-w-none rounded bg-background-card-strong" />
        <Skeleton className="h-8 w-40 rounded bg-background-card-strong" />
      </div>
      <div className="mt-5 grid w-full grid-cols-2 gap-2.5">
        {Array.from({ length: 4 }, (_, index) => (
          <Skeleton key={index} className="h-[98px] max-w-none rounded-16" />
        ))}
      </div>
    </div>
  );
}
