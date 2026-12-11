import type { CalculationResult, GemResult } from '@moun/api/server';
import * as m from 'motion/react-m';
import Image from 'next/image';

import { ScreenHeader } from '@/shared/components/layout/screen-header';
import { Card } from '@/shared/components/ui/card';
import { Gem } from '@/shared/components/ui/gem';
import { IconLink } from '@/shared/components/ui/icon-button';
import { ELEMENT_NAME } from '@/shared/utils/element';
import { riseIn } from '@/shared/utils/motion';

import { monthPeriod } from '../utils/month-period';
import chevronsDown from '../assets/chevrons-down.svg';
import { formatMonthPeriod } from '../utils/month-period';

type HeroProps = {
  name?: string;
  gem?: GemResult | null;
  calculation: CalculationResult;
  firstChapterId: string;
};

export function Hero({ name, gem, calculation, firstChapterId }: HeroProps) {
  const { targetYear, lackingElement } = calculation;
  const tiles = [
    { label: `${targetYear.year}년 흐름 점수`, value: `${targetYear.flowScore}점` },
    { label: '가장 좋은 달', value: `${targetYear.bestMonth}월` },
    { label: '가장 좋은 시기', value: monthPeriod(targetYear.bestPeriod) },
    { label: '비어 있는 기운', value: ELEMENT_NAME[lackingElement] },
  ];

  return (
    // 아래는 늘 떠 있는 소원 빌러 가기 바에 가리지 않게 비워 둔다.
    <div className="flex min-h-[calc(100dvh-env(safe-area-inset-top)-env(safe-area-inset-bottom))] flex-col pb-24">
      <ScreenHeader right={<IconLink icon="close" href="/" aria-label="결과 닫기" />} />
      <div className="flex flex-col items-center gap-6">
        <m.div {...riseIn(0)}>
          <Gem width={171} />
        </m.div>
        <div className="flex flex-col gap-4 text-center">
          <m.p {...riseIn(1)} className="text-body-lg text-label-alternative">
            {name ? `${name}님의 원석은` : '나의 원석은'}
          </m.p>
          <m.h1 {...riseIn(2)} className="text-display text-balance">
            {gem ? `${gem.title}이에요` : '나의 사주 결과'}
          </m.h1>
          {gem && (
            <m.p {...riseIn(3)} className="text-body-lg text-label-alternative">
              {gem.summary}
            </m.p>
          )}
        </div>
      </div>

      <m.dl {...riseIn(4)} className="mt-11 grid grid-cols-2 gap-2.5">
        {tiles.map(({ label, value }) => (
          <Card key={label} className="flex flex-col gap-2.5 p-[18px]">
            <dt className="text-body-sm text-label-alternative">{label}</dt>
            <dd className="text-display">{value}</dd>
          </Card>
        ))}
      </m.dl>

      <m.a
        {...riseIn(5)}
        href={`#${firstChapterId}`}
        className="mt-auto flex flex-col items-center gap-1 pt-12 text-body-sm text-label-alternative"
      >
        내려서 하나씩 확인해 보세요
        {/* 계속 움직이지 않게 몇 번만 튀고 멈춘다 */}
        <m.span
          animate={{ y: [0, 8, 0] }}
          transition={{ duration: 0.9, ease: 'easeInOut', repeat: 2, repeatDelay: 0.4, delay: 1.2 }}
        >
          <Image src={chevronsDown} alt="" width={24} height={36} />
        </m.span>
      </m.a>
    </div>
  );
}
