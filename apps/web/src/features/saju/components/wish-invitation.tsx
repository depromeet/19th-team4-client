'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useId, useRef, useState } from 'react';

import { Stone } from '@/shared/components/ui/stone';
import { WISH_TRANSITION, WishGemTransition } from '@/shared/components/wish-transition';

/** 아직 비어 있는 돌탑 층 (아래부터). Figma 306×168 영역 기준 % */
const EMPTY_STONES = [
  { left: 34.3, top: 36.3, width: 31.4, height: 16.7, opacity: 0.64 },
  { left: 36.6, top: 18.5, width: 26.8, height: 14.9, opacity: 0.44 },
  { left: 38.9, top: 2.4, width: 22.2, height: 13.1, opacity: 0.3 },
] as const;

type WishInvitationProps = { href: '/towers/new' | `/towers/new?reading=${string}` };

/**
 * 결과 마지막 페이지 (Figma Final, 자동 이동 바는 콘텐츠 수정본 358:1952)
 * 안내 문구가 다 보이면 3초를 세고 돌탑 소개로 한 번 넘어간다. 앞 페이지로 가면 처음부터 다시 센다.
 */
export function WishInvitation({ href }: WishInvitationProps) {
  const headingId = useId();
  const router = useRouter();
  const textRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(false);
  // 넘어간 뒤 뒤로 돌아와도 다시 넘기지 않는다. 이 페이지를 벗어나면 풀린다.
  const [advanced, setAdvanced] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        const visible = entry!.intersectionRatio >= 1;
        setActive(visible);
        if (!visible) setAdvanced(false);
      },
      { threshold: 1, rootMargin: '0px 0px -56px 0px' }, // 아래 고정 진행 바(56px)에 가리지 않아야 한다.
    );
    observer.observe(textRef.current!);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!active || advanced) return;
    const timer = setTimeout(() => {
      setAdvanced(true);
      router.push(href, { transitionTypes: [WISH_TRANSITION] });
    }, 3_000);
    return () => clearTimeout(timer);
  }, [active, advanced, href, router]);

  return (
    <section
      data-section="hide-bar"
      aria-labelledby={headingId}
      className="flex min-h-screen-safe flex-col justify-center pt-22 pb-35"
    >
      {/* Figma 360:3138: 카드 354x413 가운데 정렬, 여백 0 24, 뒤 판은 blur 77 */}
      <div className="relative isolate flex min-h-[413px] flex-col items-center justify-center gap-4 rounded-16 px-6">
        <div
          aria-hidden
          className="absolute inset-0 -z-10 rounded-16 bg-background-card-strong blur-[77px]"
        />
        <div aria-hidden className="relative aspect-[306/168] w-full max-w-[306px]">
          <div className="absolute top-[89.3%] left-[28.4%] h-[7.1%] w-[43.1%] bg-ground-shadow blur-[4px]" />
          {EMPTY_STONES.map(({ left, top, width, height, opacity }) => (
            <div
              key={top}
              className="absolute rounded-[50%] border-[1.3px] border-dashed border-label-strong/90 bg-label-strong/3"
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
            <Stone type="gemLarge" className="absolute top-[42.9%] left-[32%] w-[36.1%]" />
          </WishGemTransition>
        </div>
        <div ref={textRef} className="flex flex-col gap-4 text-center">
          <h2 id={headingId} className="text-title-lg">
            이제, 소원을 빌 차례예요
          </h2>
          <p className="text-body-md text-label-alternative">
            소원 하나를 정하면, 그 소원을 위한
            <br />
            돌탑이 원석 위로 쌓이기 시작해요.
          </p>
        </div>
      </div>
      {active && !advanced && (
        <div className="fixed inset-x-0 bottom-0 z-20 mx-auto flex max-w-120 flex-col items-center gap-4 pb-[calc(env(safe-area-inset-bottom)+1rem)]">
          <div className="h-1 self-stretch bg-label-strong/10">
            <div className="h-full origin-left scale-x-100 bg-linear-to-r from-[#AEE9FE] via-accent-normal via-33% to-[#FFA89F] transition-[scale] duration-3000 ease-linear motion-reduce:transition-none starting:scale-x-0" />
          </div>
          <p role="status" className="text-body-md-strong">
            3초 뒤에 소원을 빌러가요
          </p>
        </div>
      )}
    </section>
  );
}
