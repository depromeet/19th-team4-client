import type { ButtonHTMLAttributes } from 'react';

import { cn } from '@/shared/utils/cn';

type ButtonVariant = 'primary' | 'ghost';

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  /** primary: 아이보리 배경의 주요 CTA (Figma `btn`, `cta`) / ghost: 배경 없는 보조 액션 (Figma `cta-skip`) */
  variant?: ButtonVariant;
};

const VARIANT_CLASS: Record<ButtonVariant, string> = {
  primary: 'bg-ivory text-ink disabled:opacity-40',
  ghost: 'text-cream/60 disabled:opacity-40',
};

/**
 * 화면 하단 등에 쓰는 가득 찬 폭의 버튼.
 * 좌우 24px 여백은 MobileShell 이 담당하므로 버튼 자체는 부모 폭을 그대로 채운다.
 */
export function Button({ variant = 'primary', type = 'button', className, ...props }: ButtonProps) {
  return (
    <button
      type={type}
      className={cn(
        'flex w-full items-center justify-center overflow-hidden rounded-2xl px-7 py-4 text-base leading-normal font-semibold whitespace-nowrap transition-opacity active:opacity-80 disabled:cursor-not-allowed',
        VARIANT_CLASS[variant],
        className,
      )}
      {...props}
    />
  );
}
