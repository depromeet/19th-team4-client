'use client';

import type { ButtonHTMLAttributes } from 'react';

import { cn } from '@/shared/utils/cn';

type SwitchProps = Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'onChange' | 'children'> & {
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
};

export function Switch({ checked, onCheckedChange, className, disabled, ...props }: SwitchProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      disabled={disabled}
      onClick={() => onCheckedChange(!checked)}
      className={cn(
        'cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-line-focus disabled:cursor-not-allowed aria-disabled:cursor-not-allowed',
        'relative inline-flex h-8 w-13 shrink-0 items-center rounded-full p-0.75 disabled:opacity-40 motion-safe:transition-[background-color,box-shadow]',
        checked ? 'bg-accent-normal shadow-[0_0_12px] shadow-accent-glow/35' : 'bg-line-strong',
        className,
      )}
      {...props}
    >
      <span
        aria-hidden
        className={cn(
          'size-6.5 rounded-full bg-static-white shadow-[0_2px_6px_#00000040] motion-safe:transition-transform',
          checked && 'translate-x-5',
        )}
      />
    </button>
  );
}
