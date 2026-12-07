import type { ButtonHTMLAttributes } from 'react';

import { cn } from '@/shared/utils/cn';

type ButtonVariant = 'main' | 'sub';

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  /** main: 주요 CTA (Figma Bottom CTA `Main button`) / sub: 그 아래 글자 버튼 (`Sub button`) */
  variant?: ButtonVariant;
  /** Loading 상태: 누를 수 없고 글자 대신 스피너를 보여준다 */
  loading?: boolean;
};

const VARIANT_CLASS: Record<ButtonVariant, string> = {
  main: 'h-14 rounded-16 bg-primary-normal px-7 text-label-inverse active:bg-primary-pressed disabled:bg-primary-disabled disabled:text-label-disabled',
  sub: 'h-10 text-label-alternative disabled:text-label-disabled',
};

/** 화면 폭을 채우는 버튼 (Figma `Bottom CTA`). 좌우 24px 여백은 MobileShell 이 담당한다. */
export function Button({
  variant = 'main',
  loading = false,
  type = 'button',
  className,
  disabled,
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={cn(
        'flex w-full items-center justify-center overflow-hidden text-title-sm whitespace-nowrap transition-colors disabled:cursor-not-allowed',
        VARIANT_CLASS[variant],
        // Loading 은 Enabled 색을 유지한다.
        loading && 'disabled:bg-primary-normal',
        className,
      )}
      {...props}
    >
      {loading ? (
        <>
          <span
            aria-hidden
            className="size-5.5 animate-spin rounded-full border-2 border-label-inverse/20 border-t-label-inverse motion-reduce:animate-none"
          />
          {/* 스피너만 보이는 동안에도 버튼 이름은 남긴다. */}
          <span className="sr-only">{children}</span>
        </>
      ) : (
        children
      )}
    </button>
  );
}
