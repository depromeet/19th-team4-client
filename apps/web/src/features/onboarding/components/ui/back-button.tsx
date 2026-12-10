import type { ButtonHTMLAttributes } from 'react';

import { cn } from '@/shared/utils/cn';

type BackButtonProps = Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'>;

/** Top Bar 왼쪽 뒤로 가기 버튼 (Figma `Icon Button` + `icon/back`, 44px · 배경 블러) */
export function BackButton({ type = 'button', className, ...props }: BackButtonProps) {
  return (
    <button
      type={type}
      aria-label="뒤로 가기"
      className={cn(
        'flex size-11 shrink-0 items-center justify-center rounded-full bg-surface-card-strong backdrop-blur-[10px] transition-opacity active:opacity-70',
        className,
      )}
      {...props}
    >
      {/* eslint-disable-next-line @next/next/no-img-element -- 정적 SVG 아이콘 */}
      <img src="/images/onboarding/back.svg" alt="" aria-hidden width={24} height={24} />
    </button>
  );
}
