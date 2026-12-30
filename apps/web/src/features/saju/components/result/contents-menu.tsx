import type { RefObject } from 'react';

import { cn } from '@/shared/utils/cn';

import styles from './result.module.css';

type ContentsMenuProps = {
  id: string;
  chapters: readonly string[];
  current: string;
  open: boolean;
  onSelect: (chapter: string) => void;
};

/** 11-2-1 목차. 고르면 그 장의 첫 화면으로 바로 간다. */
export function ContentsMenu({ id, chapters, current, open, onSelect }: ContentsMenuProps) {
  return (
    <nav
      id={id}
      aria-label="목차"
      inert={!open}
      data-open={open || undefined}
      className={cn(
        styles.menu,
        'absolute inset-0 z-10 overflow-y-auto bg-background-normal pt-[calc(var(--safe-top)+88px)] pb-6',
      )}
    >
      <ul>
        {chapters.map((chapter, i) => (
          <li key={chapter}>
            <button
              type="button"
              aria-current={chapter === current || undefined}
              onClick={() => onSelect(chapter)}
              className={cn(
                styles.menuItem,
                'min-h-14.5 w-full cursor-pointer text-title-md text-label-alternative focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-line-focus aria-current:text-label-strong',
              )}
              style={{ '--i': i }}
            >
              {chapter}
            </button>
          </li>
        ))}
      </ul>
    </nav>
  );
}

/** 지금 보는 장 이름. 누르면 목차를 여닫는다. */
export function ContentsButton({
  ref,
  controls,
  open,
  onClick,
  children,
}: {
  ref: RefObject<HTMLButtonElement | null>;
  controls: string;
  open: boolean;
  onClick: () => void;
  children: string;
}) {
  return (
    <button
      ref={ref}
      type="button"
      aria-expanded={open}
      aria-controls={controls}
      onClick={onClick}
      className={cn(
        styles.chrome,
        'flex min-h-11 min-w-0 cursor-pointer items-center gap-[7px] rounded-12 px-3 text-title-sm focus-visible:outline-2 focus-visible:outline-line-focus',
      )}
    >
      {children}
      <svg
        aria-hidden
        viewBox="0 0 12 12"
        className={cn('size-3 shrink-0 transition-[rotate]', open && 'rotate-180')}
      >
        <path
          d="m2 4 4 4 4-4"
          fill="none"
          stroke="currentColor"
          strokeWidth="1"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </button>
  );
}
