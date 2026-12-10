'use client';

import type { ButtonHTMLAttributes } from 'react';

import { cn } from '@/shared/utils/cn';

type SwitchProps = Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'onChange' | 'children'> & {
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
};

/**
 * 51×31 토글 스위치 (Figma `Switch/Off`).
 * 디자인에는 Off 상태만 있어 On 상태는 아이보리 트랙 + 잉크 노브로 임시 지정했다.
 */
export function Switch({ checked, onCheckedChange, className, disabled, ...props }: SwitchProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      disabled={disabled}
      onClick={() => onCheckedChange(!checked)}
      className={cn(
        'relative inline-flex h-7.75 w-12.75 shrink-0 items-center rounded-full p-0.5 transition-colors disabled:cursor-not-allowed disabled:opacity-40',
        checked ? 'bg-ivory' : 'bg-white/8',
        className,
      )}
      {...props}
    >
      <span
        aria-hidden
        className={cn(
          'size-6.75 rounded-full transition-transform',
          checked ? 'translate-x-5 bg-ink' : 'translate-x-0 bg-white/6',
        )}
      />
    </button>
  );
}
