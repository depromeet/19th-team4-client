import { cn } from '@/shared/utils/cn';

export function Skeleton({
  variant = 'line',
  className,
}: {
  variant?: 'line' | 'card' | 'mission';
  className?: string;
}) {
  if (variant === 'line') {
    return (
      <div
        aria-hidden
        className={cn(
          'h-4 w-full max-w-50 rounded-full bg-background-card',
          'animate-pulse motion-reduce:animate-none',
          className,
        )}
      />
    );
  }
  if (variant === 'card') {
    return (
      <div
        aria-hidden
        className={cn(
          'flex h-30 flex-col gap-3 rounded-16 bg-background-card p-5',
          'animate-pulse motion-reduce:animate-none',
          className,
        )}
      >
        <div className="h-3.5 w-30 max-w-full rounded-full bg-background-card-strong" />
        <div className="h-3.5 w-65 max-w-full rounded-full bg-background-card-strong" />
        <div className="h-3.5 w-50 max-w-full rounded-full bg-background-card-strong" />
      </div>
    );
  }
  return (
    <div
      aria-hidden
      className={cn(
        'flex h-16 items-center gap-3 rounded-full bg-background-card px-3',
        'animate-pulse motion-reduce:animate-none',
        className,
      )}
    >
      <div className="size-9 shrink-0 rounded-full bg-background-card-strong" />
      <div className="w-full space-y-1.5">
        <div className="h-3 w-15 max-w-full rounded-full bg-background-card-strong" />
        <div className="h-3 w-42.5 max-w-full rounded-full bg-background-card-strong" />
      </div>
    </div>
  );
}
