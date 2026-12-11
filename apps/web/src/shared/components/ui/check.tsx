import type { InputHTMLAttributes } from 'react';

import { cn } from '@/shared/utils/cn';

import { Icon } from './icon';

export function Check({
  className,
  ...props
}: Omit<InputHTMLAttributes<HTMLInputElement>, 'type'>) {
  return (
    <span className={cn('relative inline-grid size-6 shrink-0 place-items-center', className)}>
      <input
        type="checkbox"
        className="peer absolute inset-0 z-10 m-0 cursor-pointer opacity-0 disabled:cursor-not-allowed"
        {...props}
      />
      <span className="grid size-4.5 place-items-center rounded-full bg-common-white/35 text-label-inverse peer-checked:bg-label-strong peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-label-strong peer-disabled:opacity-40 motion-safe:transition-colors">
        <Icon name="check" size={18} className="size-3.5" />
      </span>
    </span>
  );
}
