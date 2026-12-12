import type { Route } from 'next';
import Link from 'next/link';
import type { ButtonHTMLAttributes } from 'react';

import { cn } from '@/shared/utils/cn';

const providerLabels = {
  naver: '네이버 로그인',
  kakao: '카카오로 시작하기',
  apple: '애플로 시작하기',
};

export type SocialProvider = keyof typeof providerLabels;
type SocialLoginProps = Pick<ButtonHTMLAttributes<HTMLButtonElement>, 'onClick' | 'disabled'> & {
  provider: SocialProvider;
  href?: Route;
  loading?: boolean;
};

export function SocialLoginButton({
  provider,
  href,
  loading = false,
  disabled = false,
  onClick,
}: SocialLoginProps) {
  const label = providerLabels[provider];
  const content = (
    <>
      {/* eslint-disable-next-line @next/next/no-img-element -- 정적 SVG 아이콘 */}
      <img
        src={`/images/social/${provider}.svg`}
        alt=""
        width={22}
        height={22}
        className="absolute left-[22px]"
      />
      {loading ? '연결 중…' : label}
    </>
  );
  return href && !loading && !disabled ? (
    <Link
      href={href}
      className={cn(
        'cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-line-focus disabled:cursor-not-allowed aria-disabled:cursor-not-allowed',
        'relative flex min-h-13 w-full items-center justify-center rounded-12 px-12 py-3.5 text-center text-title-sm active:opacity-80 disabled:opacity-60 motion-safe:transition-opacity',
        provider === 'naver' && 'bg-common-white text-label-inverse',
        provider === 'kakao' && 'bg-brand-kakao text-label-inverse',
        provider === 'apple' && 'bg-label-inverse text-common-white',
      )}
    >
      {content}
    </Link>
  ) : (
    <button
      type="button"
      className={cn(
        'cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-line-focus disabled:cursor-not-allowed aria-disabled:cursor-not-allowed',
        'relative flex min-h-13 w-full items-center justify-center rounded-12 px-12 py-3.5 text-center text-title-sm active:opacity-80 disabled:opacity-60 motion-safe:transition-opacity',
        provider === 'naver' && 'bg-common-white text-label-inverse',
        provider === 'kakao' && 'bg-brand-kakao text-label-inverse',
        provider === 'apple' && 'bg-label-inverse text-common-white',
      )}
      aria-label={loading ? `${label} 연결 중` : undefined}
      aria-busy={loading || undefined}
      disabled={loading || disabled}
      onClick={onClick}
    >
      {content}
    </button>
  );
}
