import type { InputHTMLAttributes, ReactNode } from 'react';

import { cn } from '@/shared/utils/cn';

import { SelectMark } from './select-mark';

type AgreeRowProps = Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'children'> & {
  label: string;
  all?: boolean;
  detail?: ReactNode;
};

export function AgreeRow({ label, all, detail, className, ...props }: AgreeRowProps) {
  return (
    <div className={cn('flex items-center justify-between gap-3', className)}>
      <label
        className={cn(
          'group/row relative flex min-w-0 flex-1 cursor-pointer items-center gap-3 rounded-12 py-[0.8125rem] has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-line-focus has-disabled:cursor-not-allowed has-disabled:opacity-40 motion-safe:transition-colors',
          all
            ? 'text-title-md tracking-[-0.02em] text-label-strong'
            : 'text-body-lg tracking-[-0.02em] text-label-normal has-checked:text-label-strong',
        )}
      >
        <input
          type="checkbox"
          className="absolute inset-0 m-0 cursor-pointer opacity-0 disabled:cursor-not-allowed"
          {...props}
        />
        <SelectMark type="check" />
        <span>{label}</span>
      </label>
      {detail}
    </div>
  );
}
