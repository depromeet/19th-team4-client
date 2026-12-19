import type { ComponentPropsWithRef, ReactNode } from 'react';

import { cn } from '@/shared/utils/cn';

type OptionCardProps = ComponentPropsWithRef<'button'> & {
  title: string;
  description: ReactNode;
  selected?: boolean;
};

export function OptionCard({
  title,
  description,
  selected = false,
  className,
  role,
  ...props
}: OptionCardProps) {
  return (
    <button
      type="button"
      role={role}
      aria-pressed={role === 'radio' ? undefined : selected}
      className={cn(
        'cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-line-focus disabled:cursor-not-allowed aria-disabled:cursor-not-allowed',
        'flex min-h-20 w-full flex-col items-start justify-center gap-1 rounded-16 px-4 text-left disabled:opacity-40 motion-safe:transition-[background-color,color,scale] motion-safe:enabled:active:scale-[0.98]',
        selected
          ? 'bg-surface-selected text-label-inverse'
          : 'bg-background-card active:bg-background-card-strong',
        className,
        role,
      )}
      {...props}
    >
      <span className="text-title-sm">{title}</span>
      <span
        className={cn(
          'text-caption motion-safe:transition-colors',
          selected ? 'text-label-inverse' : 'text-label-alternative',
        )}
      >
        {description}
      </span>
    </button>
  );
}
