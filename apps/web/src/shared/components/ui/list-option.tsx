import type { AnchorHTMLAttributes, ButtonHTMLAttributes } from 'react';

import { cn } from '@/shared/utils/cn';

type ListOptionProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  selected?: boolean;
  input?: boolean;
};

export function ListOption({ selected, input, className, ...props }: ListOptionProps) {
  return (
    <button
      type="button"
      aria-pressed={input ? undefined : !!selected}
      className={cn(
        'cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-line-focus disabled:cursor-not-allowed aria-disabled:cursor-not-allowed',
        'flex min-h-14 w-full items-center gap-2 rounded-16 py-2 pr-4 pl-5 text-left text-body-lg motion-safe:transition-colors',
        'disabled:opacity-40',
        selected
          ? 'bg-surface-selected text-label-inverse'
          : 'bg-surface-card active:bg-surface-card-strong',
        input && !selected && 'text-label-assistive',
        className,
      )}
      {...props}
    />
  );
}

export function ListOptionLink({ className, ...props }: AnchorHTMLAttributes<HTMLAnchorElement>) {
  return (
    <a
      className={cn(
        'cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-line-focus disabled:cursor-not-allowed aria-disabled:cursor-not-allowed',
        'flex min-h-14 w-full items-center gap-2 rounded-16 py-2 pr-4 pl-5 text-left text-body-lg motion-safe:transition-colors',
        'bg-surface-card text-label-assistive active:bg-surface-card-strong',
        className,
      )}
      {...props}
    />
  );
}
