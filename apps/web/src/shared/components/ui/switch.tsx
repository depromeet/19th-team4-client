'use client';

import type { ButtonHTMLAttributes } from 'react';

import { cn } from '@/shared/utils/cn';

type SwitchProps = Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'onChange' | 'children'> & {
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
};

/** 52×32 토글 (Figma `Switch`: On 은 강조색 트랙, Off 는 흰색 16% 트랙, 노브는 흰색) */
export function Switch({ checked, onCheckedChange, className, disabled, ...props }: SwitchProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      disabled={disabled}
      onClick={() => onCheckedChange(!checked)}
      className={cn(
        'relative inline-flex h-8 w-13 shrink-0 items-center rounded-full p-0.75 transition-colors disabled:cursor-not-allowed disabled:opacity-40',
        checked ? 'bg-accent-cyan' : 'bg-common-white/16',
        className,
      )}
      {...props}
    >
      <span
        aria-hidden
        className={cn(
          'size-6.5 rounded-full bg-common-white transition-transform',
          checked ? 'translate-x-5' : 'translate-x-0',
        )}
      />
    </button>
  );
}
