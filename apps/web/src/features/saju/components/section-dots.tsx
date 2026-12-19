import { cn } from '@/shared/utils/cn';

/** 화면 오른쪽에 세로로 놓인 페이지 위치 표시. 지나온 페이지까지 점을 채우고, index 가 0 보다 작으면(첫 화면) 숨긴다. */
export function SectionDots({ count, index }: { count: number; index: number }) {
  if (count < 2) return null;
  return (
    <div
      aria-hidden
      className={cn(
        'pointer-events-none fixed inset-x-0 top-1/2 z-20 mx-auto max-w-120 transition-opacity duration-350 motion-reduce:transition-none',
        index < 0 && 'opacity-0',
      )}
    >
      <div className="absolute right-2.5 flex -translate-y-1/2 flex-col gap-1.5">
        {Array.from({ length: count }, (_, i) => (
          <i
            key={i}
            data-section-dot={i}
            data-active={i === index ? true : undefined}
            className={cn(
              'block size-1.5 rounded-full bg-label-disabled transition-colors duration-350 motion-reduce:transition-none',
              i < index && 'bg-label-normal',
              i === index && 'bg-accent-normal',
            )}
          />
        ))}
      </div>
    </div>
  );
}
