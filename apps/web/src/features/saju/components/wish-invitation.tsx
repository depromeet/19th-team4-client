import Link from 'next/link';
import { useId } from 'react';

import { Gem } from '@/shared/components/ui/gem';
import { WISH_TRANSITION, WishGemTransition } from '@/shared/components/wish-transition';

/** 아직 비어 있는 돌탑 층 (아래부터). Figma 306×168 영역 기준 % */
const EMPTY_STONES = [
  { left: 34.3, top: 36.3, width: 31.4, height: 16.7, opacity: 0.64 },
  { left: 36.6, top: 18.5, width: 26.8, height: 14.9, opacity: 0.44 },
  { left: 38.9, top: 2.4, width: 22.2, height: 13.1, opacity: 0.3 },
] as const;

type WishInvitationProps = {
  href: '/towers/new' | `/towers/new?reading=${string}`;
};

export function WishInvitation({ href }: WishInvitationProps) {
  const headingId = useId();
  return (
    <section data-section aria-labelledby={headingId} className="pt-6 pb-35">
      <div className="relative isolate flex flex-col items-center gap-8 rounded-16 p-6">
        <div
          aria-hidden
          className="absolute inset-0 -z-10 rounded-16 bg-background-card-strong blur-[23px]"
        />
        <div className="flex w-full flex-col items-center gap-4">
          <div aria-hidden className="relative aspect-[306/168] w-full max-w-[306px]">
            <div className="absolute top-[89.3%] left-[28.4%] h-[7.1%] w-[43.1%] rounded-[50%] bg-common-black/55 blur-[3.4px]" />
            {EMPTY_STONES.map(({ left, top, width, height, opacity }) => (
              <div
                key={top}
                className="absolute rounded-[50%] border-[1.3px] border-dashed border-static-white/90 bg-static-white/3"
                style={{
                  left: `${left}%`,
                  top: `${top}%`,
                  width: `${width}%`,
                  height: `${height}%`,
                  opacity,
                }}
              />
            ))}
            {/* 돌탑 소개로 넘어가면 그 화면의 원석 자리로 날아간다. */}
            <WishGemTransition>
              <div className="absolute top-[56%] left-[39.2%] w-[21.6%] drop-shadow-[0_0_24px_rgba(128,204,242,0.45)]">
                <Gem width="100%" />
              </div>
            </WishGemTransition>
          </div>
          <div className="flex flex-col gap-4 text-center">
            <h2 id={headingId} className="text-title-lg">
              이제, 소원을 빌 차례예요
            </h2>
            <p className="text-body-md text-balance text-label-alternative">
              소원 하나를 정하면, 그 소원을 위한 돌탑이 원석 위로 쌓이기 시작해요.
            </p>
          </div>
        </div>
        <Link
          href={href}
          transitionTypes={[WISH_TRANSITION]}
          className="flex w-full items-center justify-center rounded-16 bg-button-normal px-4 py-[18px] text-title-sm text-label-inverse transition-opacity active:opacity-80"
        >
          소원 빌러 가기
        </Link>
      </div>
    </section>
  );
}
