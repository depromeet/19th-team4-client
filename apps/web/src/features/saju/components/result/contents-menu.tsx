import type { CSSProperties } from 'react';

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
              style={{ '--i': i } as CSSProperties}
            >
              {chapter}
            </button>
          </li>
        ))}
      </ul>
    </nav>
  );
}
