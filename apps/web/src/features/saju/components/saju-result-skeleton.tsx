import { Card } from '@/shared/components/ui/card';
import { Gem } from '@/shared/components/ui/gem';

/** 결과를 불러오는 동안 보여주는 첫 화면 모양 */
export function SajuResultSkeleton() {
  return (
    <div
      aria-busy
      aria-label="사주 결과를 불러오는 중"
      className="flex flex-col items-center gap-6 pt-[34px]"
    >
      <Gem width={171} className="opacity-60" />
      <div className="flex w-full flex-col items-center gap-3">
        <div className="h-4 w-24 animate-pulse rounded bg-surface-card-strong motion-reduce:animate-none" />
        <div className="h-8 w-56 animate-pulse rounded bg-surface-card-strong motion-reduce:animate-none" />
        <div className="h-8 w-40 animate-pulse rounded bg-surface-card-strong motion-reduce:animate-none" />
      </div>
      <div className="mt-5 grid w-full grid-cols-2 gap-2.5">
        {Array.from({ length: 4 }, (_, index) => (
          <Card key={index} className="h-[98px] animate-pulse motion-reduce:animate-none" />
        ))}
      </div>
    </div>
  );
}
