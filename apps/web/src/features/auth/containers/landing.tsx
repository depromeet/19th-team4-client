import Link from 'next/link';

import { LoginSheet } from '@/features/auth/containers/login-sheet';
import { BrowserBoundary } from '@/shared/components/client-boundary';
import { Stone } from '@/shared/components/ui/stone';

const ACTION_CLASS =
  'flex items-center justify-center text-title-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-line-focus';

/** 02 환영 화면 */
export function Landing() {
  return (
    <main className="flex flex-1 flex-col text-center">
      {/* TODO: 이미지 영역(402×430)의 최종 그림이 나오면 바꾼다. 그 전까지 돌탑을 보여준다. */}
      <div
        aria-hidden
        className="-mx-6 flex h-107.5 max-h-[49dvh] flex-col items-center justify-center"
      >
        <Stone type="mission" className="z-10 w-44" />
        <Stone type="foundationLarge" className="-mt-16 w-52" />
      </div>
      <h1 className="mt-2 text-headline font-bold tracking-[-0.03em]">모운에 오신 걸 환영해요</h1>
      <p className="mt-2 text-body-lg tracking-[-0.02em] text-label-alternative">
        돌탑을 쌓아 소원을 향해 기운을 모아봐요
      </p>
      <div className="-mx-2 mt-auto flex flex-col gap-2 pt-8 pb-[max(0px,calc(2.125rem-env(safe-area-inset-bottom)))]">
        <Link
          href="/onboarding"
          className={`${ACTION_CLASS} h-14 rounded-16 bg-button-normal text-label-inverse active:bg-button-pressed`}
        >
          처음 왔어요
        </Link>
        <Link
          href="/?login=1"
          scroll={false}
          className={`${ACTION_CLASS} h-10 rounded-12 text-label-alternative`}
        >
          이미 계정이 있어요
        </Link>
      </div>
      <BrowserBoundary fallback={null}>
        <LoginSheet />
      </BrowserBoundary>
    </main>
  );
}
