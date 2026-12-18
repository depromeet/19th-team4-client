import type { Route } from 'next';
import Link from 'next/link';
import type { ButtonHTMLAttributes } from 'react';

import { cn } from '@/shared/utils/cn';

export type IconButtonIcon = 'back' | 'close' | 'share' | 'reroll' | 'mypage' | 'bell';

type IconButtonProps = Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'> & {
  icon: IconButtonIcon;
  'aria-label': string;
};

const ICON_SRC: Record<IconButtonIcon, string> = {
  back: '/images/icons/chevron-left.svg',
  close: '/images/icons/xmark.svg',
  share: '/images/icons/share.svg',
  reroll: '/images/icons/reroll.svg',
  mypage: '/images/icons/person.svg',
  bell: '/images/icons/bell.svg',
};

/** SVG 를 마스크로 써서 아이콘 색이 테마 토큰을 따른다. */
function Icon({ icon }: { icon: IconButtonIcon }) {
  return (
    <span
      aria-hidden
      className="size-6 bg-label-strong"
      style={{ mask: `url(${ICON_SRC[icon]}) center / contain no-repeat` }}
    />
  );
}

export function IconButton({ icon, type = 'button', className, ...props }: IconButtonProps) {
  return (
    <button
      type={type}
      className={cn(
        'cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-line-focus disabled:cursor-not-allowed aria-disabled:cursor-not-allowed',
        'flex size-11 shrink-0 items-center justify-center rounded-full bg-background-card-strong backdrop-blur-glass active:bg-surface-selected active:*:bg-label-inverse disabled:*:opacity-30 motion-safe:transition-[background-color,scale] motion-safe:not-disabled:active:scale-95',
        className,
      )}
      {...props}
    >
      <Icon icon={icon} />
    </button>
  );
}

export function IconLink({
  icon,
  href,
  'aria-label': label,
}: {
  icon: IconButtonIcon;
  href: Route;
  'aria-label': string;
}) {
  return (
    <Link
      href={href}
      aria-label={label}
      className="flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-full bg-background-card-strong backdrop-blur-glass focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-line-focus active:bg-surface-selected active:*:bg-label-inverse aria-disabled:cursor-not-allowed motion-safe:transition-[background-color,scale] motion-safe:active:scale-95"
    >
      <Icon icon={icon} />
    </Link>
  );
}
