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

/** 44px 원형 아이콘 버튼 (Figma `Icon Button`: Default, Pressed, Disabled) */
export function IconButton({ icon, type = 'button', className, ...props }: IconButtonProps) {
  return (
    <button
      type={type}
      className={cn(
        'flex size-11 shrink-0 items-center justify-center rounded-full bg-surface-card-strong transition-colors active:bg-surface-selected disabled:cursor-not-allowed disabled:*:opacity-30',
        className,
      )}
      {...props}
    >
      {/* eslint-disable-next-line @next/next/no-img-element -- 정적 SVG 아이콘 */}
      <img src={ICON_SRC[icon]} alt="" aria-hidden width={24} height={24} className="size-6" />
    </button>
  );
}
