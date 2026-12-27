import Link from 'next/link';

import { SocialLoginButtons } from '@/features/auth/containers/social-login-buttons';
import { Stone } from '@/shared/components/ui/stone';

export function Landing() {
  return (
    <main className="flex flex-1 flex-col items-center text-center">
      <div className="flex flex-1 flex-col items-center justify-center gap-[clamp(2rem,7dvh,5rem)] py-4">
        <div>
          <h1 className="text-[3.5rem] leading-tight font-bold tracking-[-0.06em]">모운</h1>
          <p className="mt-3 text-body-lg text-label-alternative">사주로 읽고, 매일 쌓는 나의 운</p>
        </div>
        <div aria-hidden className="relative grid place-items-center">
          <svg viewBox="0 0 320 280" className="absolute w-[min(85vw,22rem)] text-white/70">
            <ellipse
              cx="160"
              cy="140"
              rx="154"
              ry="61"
              transform="rotate(-24 160 140)"
              fill="none"
              stroke="currentColor"
              strokeOpacity=".28"
            />
            <path
              fill="currentColor"
              d="M58 55q0 11 9 11-9 0-9 11 0-11-9-11 9 0 9-11M265 183q0 8 7 8-7 0-7 8 0-8-7-8 7 0 7-8"
            />
            <circle cx="236" cy="48" r="3" fill="currentColor" />
          </svg>
          <div className="relative flex flex-col items-center drop-shadow-[0_0_34px_rgba(110,180,255,0.35)]">
            <div className="z-10 -mb-3">
              <Stone type="mission" className="w-55" />
            </div>
            <Stone type="foundation" className="w-55" />
          </div>
        </div>
      </div>
      <div className="flex w-full flex-col gap-2 pb-6">
        <Link
          href="/terms"
          className="flex h-14 items-center justify-center rounded-16 bg-button-normal text-title-sm text-label-inverse active:bg-button-pressed"
        >
          사주 확인하기
        </Link>
        <SocialLoginButtons entry="landing" />
      </div>
    </main>
  );
}
