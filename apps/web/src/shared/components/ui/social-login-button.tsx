import type { ButtonHTMLAttributes } from 'react';

import { cn } from '@/shared/utils/cn';

export type SocialProvider = 'naver' | 'kakao' | 'apple';

type SocialLoginProps = Pick<ButtonHTMLAttributes<HTMLButtonElement>, 'onClick' | 'disabled'> & {
  provider: SocialProvider;
  label?: string;
  loading?: boolean;
};

export function SocialLoginButton({
  provider,
  label,
  loading = false,
  disabled = false,
  onClick,
}: SocialLoginProps) {
  const text =
    label ??
    {
      naver: '네이버로 시작하기',
      kakao: '카카오로 시작하기',
      apple: '애플로 시작하기',
    }[provider];

  return (
    <button
      type="button"
      className={cn(
        'cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-line-focus disabled:cursor-not-allowed aria-disabled:cursor-not-allowed',
        'relative flex min-h-13 w-full items-center justify-center rounded-12 px-12 py-3.5 text-center text-title-sm active:opacity-80 aria-busy:opacity-60 motion-safe:transition-opacity',
        provider === 'naver' && 'bg-button-secondary text-static-black',
        provider === 'kakao' && 'bg-brand-kakao text-static-black',
        provider === 'apple' && 'bg-background-card-strong text-label-strong',
      )}
      aria-label={loading ? `${text} 연결 중` : undefined}
      aria-busy={loading || undefined}
      disabled={loading || disabled}
      onClick={onClick}
    >
      <span
        aria-hidden
        className={cn(
          'absolute left-[22px] size-6',
          provider === 'naver' && 'bg-brand-naver',
          provider === 'kakao' && 'bg-static-black',
          provider === 'apple' && 'bg-label-strong',
        )}
        style={{ mask: `url(/images/social/${provider}.svg) center / contain no-repeat` }}
      />
      {loading ? '연결 중…' : text}
    </button>
  );
}
