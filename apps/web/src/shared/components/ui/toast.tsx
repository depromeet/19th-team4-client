import type { ReactNode } from 'react';

import { cn } from '@/shared/utils/cn';

import { Icon } from './icon';

type ToastVariant = 'default' | 'error' | 'success' | 'offline';

export function Toast({
  children,
  variant = 'default',
}: {
  children: ReactNode;
  variant?: ToastVariant;
}) {
  return (
    <div
      role={variant === 'error' ? 'alert' : 'status'}
      className="flex min-h-12 items-center gap-2.5 rounded-[14px] bg-surface-elevated px-4 py-3.5 text-body-md-strong motion-safe:transition-[opacity,translate] motion-safe:duration-200 motion-safe:starting:translate-y-2 motion-safe:starting:opacity-0"
    >
      {variant !== 'default' && (
        <Icon
          name={variant === 'success' ? 'check' : 'exclamation-circle'}
          size={20}
          className={cn(
            'shrink-0',
            variant === 'error' && 'text-status-negative',
            variant === 'success' && 'text-status-positive',
          )}
        />
      )}
      {children}
    </div>
  );
}
