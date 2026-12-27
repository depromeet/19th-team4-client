import type { Route } from 'next';
import Link from 'next/link';
import type { ButtonHTMLAttributes } from 'react';

import { cn } from '@/shared/utils/cn';

const providerLabels = {
  naver: '네이버 로그인',
  kakao: '카카오로 시작하기',
  apple: '애플로 시작하기',
};

/** 로고는 마스크로 그려 애플 로고가 테마의 글자색을 따른다. */
const iconColors = {
  naver: 'bg-brand-naver',
  kakao: 'bg-static-black',
  apple: 'bg-label-strong',
};

export type SocialProvider = keyof typeof providerLabels;
type SocialLoginProps = Pick<ButtonHTMLAttributes<HTMLButtonElement>, 'onClick' | 'disabled'> & {
  provider: SocialProvider;
  label?: string;
  href?: Route;
  loading?: boolean;
};

export function SocialLoginButton({
  provider,
  label = providerLabels[provider],
  href,
  loading = false,
  disabled = false,
  onClick,
}: SocialLoginProps) {
  const className = cn(
    'cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-line-focus disabled:cursor-not-allowed aria-disabled:cursor-not-allowed',
    'relative flex min-h-13 w-full items-center justify-center rounded-12 px-12 py-3.5 text-center text-title-sm active:opacity-80 aria-busy:opacity-60 motion-safe:transition-opacity',
    provider === 'naver' && 'bg-button-secondary text-static-black',
    provider === 'kakao' && 'bg-brand-kakao text-static-black',
    provider === 'apple' && 'bg-background-card-strong text-label-strong',
  );
  const content = (
    <>
      <span
        aria-hidden
        className={cn('absolute left-[22px] size-6', iconColors[provider])}
        style={{ mask: `url(/images/social/${provider}.svg) center / contain no-repeat` }}
      />
      {loading ? '연결 중…' : label}
    </>
  );
  return href && !loading && !disabled ? (
    <Link href={href} className={className}>
      {content}
    </Link>
  ) : (
    <button
      type="button"
      className={className}
      aria-label={loading ? `${label} 연결 중` : undefined}
      aria-busy={loading || undefined}
      disabled={loading || disabled}
      onClick={onClick}
    >
      {content}
    </button>
  );
}
