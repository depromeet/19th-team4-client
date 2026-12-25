import type { InputHTMLAttributes, ReactNode } from 'react';

import { cn } from '@/shared/utils/cn';

type AgreeRowProps = Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'children'> & {
  label: string;
  all?: boolean;
  detail?: ReactNode;
};

/** 약관 동의 한 줄 (Figma `Agree Row`). 체크 아이콘은 늘 보이고, 고르면 진해진다. */
export function AgreeRow({ label, all, detail, className, ...props }: AgreeRowProps) {
  return (
    <div className={cn('flex items-center justify-between gap-3 px-1', className)}>
      <label
        className={cn(
          'group/row relative flex min-h-12 min-w-0 flex-1 cursor-pointer items-center gap-3 rounded-12 has-focus-visible:outline-2 has-focus-visible:outline-line-focus has-disabled:cursor-not-allowed has-disabled:opacity-40 motion-safe:transition-colors',
          all
            ? 'text-body-lg text-label-strong'
            : 'text-body-md text-label-alternative has-checked:text-label-strong',
        )}
      >
        <input
          type="checkbox"
          className="absolute inset-0 m-0 cursor-pointer opacity-0 disabled:cursor-not-allowed"
          {...props}
        />
        <span
          aria-hidden
          className="size-6 shrink-0 bg-label-assistive group-has-checked/row:bg-label-strong motion-safe:transition-colors"
          style={{ mask: 'url(/images/icons/check-circle.svg) center / contain no-repeat' }}
        />
        <span>{label}</span>
      </label>
      {detail}
    </div>
  );
}
