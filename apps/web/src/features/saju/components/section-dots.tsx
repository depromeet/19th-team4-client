import { cn } from '@/shared/utils/cn';

/** 화면 오른쪽에 세로로 놓인 장 위치 표시. 지금 장의 점이 길어진다. */
export function SectionDots({ count, index }: { count: number; index: number }) {
  if (count < 2) return null;
  return (
    <div aria-hidden className="pointer-events-none fixed inset-x-0 top-1/2 z-20 mx-auto max-w-120">
      <div className="absolute right-2.5 flex -translate-y-1/2 flex-col gap-1.5">
        {Array.from({ length: count }, (_, i) => (
          <i
            key={i}
            data-section-dot={i}
            data-active={i === index ? true : undefined}
            className={cn(
              'block w-1 rounded-full transition-[height,background-color] duration-350 motion-reduce:transition-none',
              i === index ? 'h-3.5 bg-label-normal' : 'h-1 bg-label-disabled',
            )}
          />
        ))}
      </div>
    </div>
  );
}
