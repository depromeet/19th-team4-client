import type { ButtonHTMLAttributes } from 'react';

import { cn } from '@/shared/utils/cn';

type ButtonVariant = 'main' | 'sub';

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant;
  loading?: boolean;
};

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
        'cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-line-focus disabled:cursor-not-allowed aria-disabled:cursor-not-allowed',
        'flex w-full items-center justify-center overflow-hidden text-title-sm whitespace-nowrap motion-safe:transition-[background-color,color,scale] motion-safe:enabled:active:scale-[0.98]',
        variant === 'main'
          ? 'h-14 rounded-16 bg-primary-normal px-7 text-label-inverse active:bg-primary-pressed disabled:bg-label-inverse disabled:text-label-disabled'
          : 'h-10 text-label-alternative disabled:text-label-disabled',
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
