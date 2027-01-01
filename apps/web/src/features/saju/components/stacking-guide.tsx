import { useId } from 'react';

import { ButtonLink } from '@/shared/components/ui/button';
import { Stone } from '@/shared/components/ui/stone';

/** 다시 보기의 마지막 페이지 (Figma 11-14-1). 이미 소원을 빌었으므로 홈으로 보낸다. */
export function StackingGuide({ name }: { name?: string }) {
  const headingId = useId();
  return (
    <section
      data-section="hide-bar"
      aria-labelledby={headingId}
      className="flex min-h-screen-safe flex-col pt-22 pb-4"
    >
      <div className="my-auto flex flex-col items-center py-6 text-center">
        <div aria-hidden className="relative h-58 w-[119px]">
          <div className="absolute inset-x-0 bottom-0 h-[15px] bg-radial-[closest-side] from-[#15161A]/20 to-transparent" />
          <Stone type="guideMetal" className="absolute top-[123px] left-0 w-[119px]" />
          <Stone type="guideWater" className="absolute top-[57px] left-[5.5px] w-27" />
          <Stone type="guideWood" className="absolute top-0 left-[15px] w-[89px]" />
        </div>
        <h2 id={headingId} className="mt-7 text-headline">
          돌을 하나씩 쌓아 소원을 이뤄요
        </h2>
        <p className="mt-6 text-body-lg">
          개운법을 하나 할 때마다
          <br />
          {name ? `${name}님의` : '내'} 돌탑에{' '}
          <span className="bg-linear-to-t from-accent-normal/32 from-35% to-transparent to-35% text-label-strong">
            돌이 하나 올라가요
          </span>
          .
        </p>
      </div>
      <div className="-mx-2">
        <ButtonLink href="/home">홈으로 가기</ButtonLink>
      </div>
    </section>
  );
}
