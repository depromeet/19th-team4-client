import type { ButtonHTMLAttributes } from 'react';

import { cn } from '@/shared/utils/cn';

type CtaButtonVariant = 'main' | 'sub';

type CtaButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  /** main: 56px 주요 버튼 / sub: 40px 텍스트 버튼 (Figma `Bottom CTA` Main·Sub button) */
  variant?: CtaButtonVariant;
  /** API 요청 중. 중복 탭을 막고 라벨 대신 로딩 표시를 보여준다 */
  loading?: boolean;
};

const VARIANT_CLASS: Record<CtaButtonVariant, string> = {
  main: 'h-14 rounded-2xl px-7 bg-primary-normal text-label-inverse disabled:bg-primary-disabled disabled:text-label-disabled',
  sub: 'h-10 text-label-alternative disabled:text-label-disabled',
};

/** 온보딩 하단 CTA 버튼 (Enabled / Pressed / Disabled / Loading) */
export function CtaButton({
  variant = 'main',
  loading = false,
  type = 'button',
  disabled,
  className,
  children,
  ...props
}: CtaButtonProps) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={cn(
        'relative flex w-full items-center justify-center overflow-hidden text-title-sm font-semibold whitespace-nowrap transition-[opacity,background-color,color] active:opacity-80 disabled:cursor-not-allowed disabled:active:opacity-100',
        VARIANT_CLASS[variant],
        // 로딩 중에는 비활성 색으로 바꾸지 않고 원래 모양을 유지한다
        loading && variant === 'main' && 'disabled:bg-primary-normal',
        className,
      )}
      {...props}
    >
      <span className={cn(loading && 'invisible')}>{children}</span>
      {loading && (
        <span
          aria-hidden
          className={cn(
            'absolute size-5 animate-spin rounded-full border-2 border-t-transparent',
            variant === 'main' ? 'border-label-inverse' : 'border-label-alternative',
          )}
        />
      )}
    </button>
  );
}
