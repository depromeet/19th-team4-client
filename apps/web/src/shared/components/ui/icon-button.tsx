import type { Route } from 'next';
import Link from 'next/link';
import type { ButtonHTMLAttributes } from 'react';

import { cn } from '@/shared/utils/cn';

export type IconButtonIcon = 'back' | 'close' | 'share' | 'reroll' | 'mypage';

type IconButtonProps = Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'> & {
  icon: IconButtonIcon;
  /** 아이콘만 있는 버튼이므로 스크린 리더용 이름이 꼭 필요하다 */
  'aria-label': string;
};

const ICON_SRC: Record<IconButtonIcon, string> = {
  back: '/images/icons/chevron-left.svg',
  close: '/images/icons/xmark.svg',
  share: '/images/icons/share.svg',
  reroll: '/images/icons/reroll.svg',
  mypage: '/images/icons/person.svg',
};

const ICON_BUTTON_CLASS =
  'flex size-11 shrink-0 items-center justify-center rounded-full bg-surface-card-strong transition-colors active:bg-surface-selected disabled:cursor-not-allowed disabled:*:opacity-30';

function Icon({ icon }: { icon: IconButtonIcon }) {
  // eslint-disable-next-line @next/next/no-img-element -- 정적 SVG 아이콘
  return <img src={ICON_SRC[icon]} alt="" aria-hidden width={24} height={24} className="size-6" />;
}

/** 44px 원형 아이콘 버튼 (Figma `Icon Button`: Default, Pressed, Disabled) */
export function IconButton({ icon, type = 'button', className, ...props }: IconButtonProps) {
  return (
    <button type={type} className={cn(ICON_BUTTON_CLASS, className)} {...props}>
      <Icon icon={icon} />
    </button>
  );
}

/** 다른 화면으로 가는 아이콘 버튼 (모양은 IconButton 과 같다) */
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
    <Link href={href} aria-label={label} className={ICON_BUTTON_CLASS}>
      <Icon icon={icon} />
    </Link>
  );
}
