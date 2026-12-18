'use client';

import { useRender } from '@base-ui/react/use-render';
import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactElement } from 'react';

import { cn } from '@/shared/utils/cn';

type ListOptionProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  selected?: boolean;
  input?: boolean;
  render?: ReactElement;
};

export function ListOption({ selected, input, render, className, ...props }: ListOptionProps) {
  return useRender({
    defaultTagName: 'button',
    render,
    props: {
      ...(render ? {} : { type: 'button', 'aria-pressed': input ? undefined : !!selected }),
      ...props,
      className: cn(
        'cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-line-focus disabled:cursor-not-allowed aria-disabled:cursor-not-allowed',
        'flex min-h-14 w-full items-center gap-2 rounded-16 py-2 pr-4 pl-5 text-left text-body-lg motion-safe:transition-colors',
        'disabled:opacity-40',
        selected
          ? 'bg-surface-selected text-label-inverse'
          : 'bg-background-card active:bg-background-card-strong',
        input && !selected && 'text-label-assistive',
        className,
      ),
    },
  });
}

export function ListOptionLink({ className, ...props }: AnchorHTMLAttributes<HTMLAnchorElement>) {
  return <ListOption render={<a {...props} />} input className={className} />;
}
