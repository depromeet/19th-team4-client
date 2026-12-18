import { cn } from '@/shared/utils/cn';

const DOT = {
  accent: 'bg-accent-normal',
  cream: 'bg-label-normal',
  muted: 'bg-label-assistive',
} as const;

/** 목록 간격 (Figma 기준): normal 6px + 항목 위아래 4px, tight 6px + 3px, loose 14px */
const SPACING = {
  normal: { list: 'gap-1.5 py-1.5', item: 'py-1' },
  tight: { list: 'gap-1.5 py-1.5', item: 'py-[3px]' },
  loose: { list: 'gap-3.5', item: '' },
} as const;

type BulletListProps = {
  items: readonly string[];
  dot: keyof typeof DOT;
  spacing?: keyof typeof SPACING;
};

/** 점으로 시작하는 짧은 항목 목록 */
export function BulletList({ items, dot, spacing = 'normal' }: BulletListProps) {
  return (
    <ul className={cn('flex flex-col', SPACING[spacing].list)}>
      {items.map((item) => (
        <li
          key={item}
          className={cn('flex items-center gap-3 text-body-lg', SPACING[spacing].item)}
        >
          <span aria-hidden className={cn('size-1.5 shrink-0 rounded-full', DOT[dot])} />
          {item}
        </li>
      ))}
    </ul>
  );
}
