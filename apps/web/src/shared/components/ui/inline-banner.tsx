import type { ReactNode } from 'react';

import { cn } from '@/shared/utils/cn';

import { Icon } from './icon';

export function InlineBanner({
  children,
  variant = 'info',
  onClick,
}: {
  children: ReactNode;
  variant?: 'error' | 'info' | 'offline';
  onClick?: () => void;
}) {
  const Element = onClick ? 'button' : 'div';
  return (
    <Element
      type={onClick ? 'button' : undefined}
      role={onClick ? undefined : variant === 'error' ? 'alert' : 'status'}
      className={cn(
        onClick &&
          'cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-line-focus disabled:cursor-not-allowed aria-disabled:cursor-not-allowed',
        'flex min-h-[42px] w-full items-center gap-2 rounded-12 px-3.5 py-3 text-left text-body-sm',
        variant === 'error'
          ? 'bg-status-negative-bg text-status-negative'
          : 'bg-background-card text-label-normal',
        onClick && 'active:opacity-80 motion-safe:transition-opacity',
      )}
      onClick={onClick}
    >
      {variant !== 'info' && <Icon name="exclamation-circle" size={18} className="shrink-0" />}
      <span>{children}</span>
    </Element>
  );
}
