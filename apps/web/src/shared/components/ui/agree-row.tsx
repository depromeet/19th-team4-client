import type { ComponentProps, ReactNode } from 'react';

import { cn } from '@/shared/utils/cn';

import { Check } from './check';

type AgreeRowProps = Omit<ComponentProps<typeof Check>, 'children'> & {
  label: string;
  all?: boolean;
  detail?: ReactNode;
};

export function AgreeRow({ label, all, detail, className, ...props }: AgreeRowProps) {
  return (
    <div
      className={cn(
        'flex items-center justify-between gap-3',
        all ? 'min-h-15 rounded-16 bg-background-card px-5' : 'min-h-12 px-1',
        className,
      )}
    >
      <label
        className={cn(
          'flex min-w-0 flex-1 cursor-pointer items-center gap-3 self-stretch has-disabled:cursor-not-allowed motion-safe:transition-colors',
          all
            ? 'text-body-lg text-label-strong'
            : 'text-body-md text-label-alternative has-checked:text-label-normal',
        )}
      >
        <Check {...props} />
        <span>{label}</span>
      </label>
      {detail}
    </div>
  );
}
