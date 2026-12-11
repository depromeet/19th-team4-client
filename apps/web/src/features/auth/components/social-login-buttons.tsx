import type { Route } from 'next';
import Image, { type StaticImageData } from 'next/image';
import Link from 'next/link';

import { cn } from '@/shared/utils/cn';

import apple from '../assets/apple.svg';
import kakao from '../assets/kakao.svg';
import naver from '../assets/naver.svg';

const PROVIDERS: { label: string; icon: StaticImageData; className: string }[] = [
  { label: '네이버 로그인', icon: naver, className: 'bg-common-white text-[#181B1D]' },
  {
    label: '카카오로 시작하기',
    icon: kakao,
    className: 'bg-brand-kakao text-[#171600]',
  },
  {
    label: '애플로 시작하기',
    icon: apple,
    className: 'bg-[#181B1D] text-common-white',
  },
];

/**
 * 소셜 로그인 버튼 (Figma btn_signin_social).
 * TODO(윤호): 실제 OAuth 연동 전까지는 로그인 없이 다음 화면(returnTo)으로 넘어간다.
 */
export function SocialLoginButtons({ returnTo }: { returnTo: Route }) {
  return (
    <div className="-mx-1 flex flex-col gap-2">
      {PROVIDERS.map(({ label, icon, className }) => (
        <Link
          key={label}
          href={returnTo}
          className={cn(
            'relative flex items-center justify-center rounded-12 py-3.5 text-title-sm transition-opacity active:opacity-80',
            className,
          )}
        >
          <Image src={icon} alt="" width={22} height={22} className="absolute left-[22px]" />
          {label}
        </Link>
      ))}
    </div>
  );
}
