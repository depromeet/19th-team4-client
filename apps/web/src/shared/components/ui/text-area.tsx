import type { ComponentPropsWithRef } from 'react';

import { cn } from '@/shared/utils/cn';

export function TextArea({ className, ...props }: ComponentPropsWithRef<'textarea'>) {
  return (
    <textarea
      className={cn(
        'block h-40 w-full resize-none rounded-16 bg-background-card-strong p-4 text-body-lg text-label-strong caret-accent-normal outline-none placeholder:text-label-assistive focus:ring-[1.5px] focus:ring-line-focus focus:ring-inset disabled:cursor-not-allowed disabled:text-label-disabled aria-invalid:ring-[1.5px] aria-invalid:ring-status-negative aria-invalid:ring-inset motion-safe:transition-shadow',
        className,
      )}
      {...props}
    />
  );
}
