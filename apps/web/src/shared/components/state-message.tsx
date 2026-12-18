import type { ButtonHTMLAttributes, ReactNode } from 'react';

import { cn } from '@/shared/utils/cn';

type StateMessageProps = {
  title: string;
  description?: string;
  action?: ReactNode;
  role?: 'alert' | 'status';
  className?: string;
};

export function StateMessage({
  title,
  description,
  action,
  role = 'status',
  className,
}: StateMessageProps) {
  return (
    <div
      role={role}
      className={cn(
        'flex flex-1 flex-col items-center justify-center gap-5 py-16 text-center',
        className,
      )}
    >
      <div className="flex flex-col gap-2">
        <p className="text-title-lg">{title}</p>
        {description && (
          <p className="text-body-md whitespace-pre-line text-label-alternative">{description}</p>
        )}
      </div>
      {action}
    </div>
  );
}

export function StateMessageButton({
  type = 'button',
  className,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      type={type}
      className={cn(
        'cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-line-focus disabled:cursor-not-allowed aria-disabled:cursor-not-allowed',
        'h-11 rounded-full bg-background-card-strong px-6 text-body-md-strong text-label-strong active:bg-surface-selected active:text-label-inverse disabled:opacity-40 motion-safe:transition-colors',
        className,
      )}
      {...props}
    />
  );
}
