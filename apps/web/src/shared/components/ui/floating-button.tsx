import type { ButtonHTMLAttributes } from 'react';

import { cn } from '@/shared/utils/cn';

import { Icon } from './icon';

type FloatingButtonProps = Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'> & {
  icon: 'stack' | 'arrow-up';
  'aria-label': string;
};

export function FloatingButton({ icon, className, ...props }: FloatingButtonProps) {
  return (
    <button
      type="button"
      className={cn(
        'cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-line-focus disabled:cursor-not-allowed aria-disabled:cursor-not-allowed',
        'grid size-14 shrink-0 place-items-center rounded-full bg-background-card-strong backdrop-blur-glass active:bg-surface-selected active:text-label-inverse disabled:text-label-disabled motion-safe:transition-[background-color,color,scale] motion-safe:enabled:active:scale-95',
        className,
      )}
      {...props}
    >
      <Icon name={icon} />
    </button>
  );
}
