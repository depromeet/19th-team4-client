import type { ReactNode } from 'react';

import { Icon } from './icon';

type ToastVariant = 'default' | 'success' | 'error' | 'offline';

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
      className="flex min-h-12 items-center gap-2.5 rounded-14 bg-background-toast px-4 py-3.5 text-body-md-strong text-static-white shadow-[0_8px_24px] shadow-shadow-raised motion-safe:transition-[opacity,translate] motion-safe:duration-200 motion-safe:starting:translate-y-2 motion-safe:starting:opacity-0"
    >
      {variant === 'success' && <Icon name="check" size={20} className="shrink-0" />}
      {(variant === 'error' || variant === 'offline') && (
        <Icon name="exclamation-circle" size={20} className="shrink-0" />
      )}
      {children}
    </div>
  );
}
