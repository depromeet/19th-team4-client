import { Suspense } from 'react';

import { ShellBloom } from '@/shared/components/layout/mobile-shell';
import { Stone } from '@/shared/components/ui/stone';

import { LandingLogin } from './landing-login';
import { LandingStart } from './landing-start';
import { SocialLoginButtons } from './social-login-buttons';

/** 처음 만나는 환영 화면. 처음이면 정보 입력으로, 계정이 있으면 로그인 시트로 간다. */
export function Landing() {
  return (
    <main className="flex flex-1 flex-col">
      <ShellBloom variant="none" />
      {/* TODO: 환영 이미지(402×430)가 나오면 바꾼다. 그 전까지는 돌 그림을 둔다 */}
      <div
        aria-hidden
        className="-mx-6 flex max-h-107.5 min-h-0 flex-1 flex-col items-center justify-center drop-shadow-[0_0_34px_rgba(110,180,255,0.35)]"
      >
        <Stone type="mission" className="z-10 -mb-3 w-55" />
        <Stone type="foundation" className="w-55" />
      </div>
      <div className="mt-2 flex flex-col gap-2 text-center">
        <h1 className="text-headline font-bold tracking-[-0.03em]">모운에 오신 걸 환영해요</h1>
        <p className="text-body-lg tracking-[-0.02em] text-label-alternative">
          돌탑을 쌓아 소원을 향해 기운을 모아봐요
        </p>
      </div>
      <div className="-mx-2 mt-auto flex flex-col gap-2 pt-8 pb-4">
        <LandingStart />
        <Suspense fallback={<div className="h-10" />}>
          <LandingLogin>
            <SocialLoginButtons entry="landing" />
          </LandingLogin>
        </Suspense>
      </div>
    </main>
  );
}
