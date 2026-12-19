import type {
  CalculationResult,
  GemResult,
  SajuAnalysisRequestConcernCategory,
} from '@moun/api/server';
import * as m from 'motion/react-m';

import { Card } from '@/shared/components/ui/card';
import { Stone } from '@/shared/components/ui/stone';
import { ELEMENT_NAME } from '@/shared/utils/element';
import { riseIn } from '@/shared/utils/motion';

import { monthPeriod } from '../utils/month-period';
import { bestPeriodLabel } from '../utils/topic';
import chevronsDown from '../assets/chevrons-down.svg';

type HeroProps = {
  name?: string;
  gem?: GemResult | null;
  calculation: CalculationResult;
  concernCategory?: SajuAnalysisRequestConcernCategory;
  firstChapterId: string;
};

export function Hero({ name, gem, calculation, concernCategory, firstChapterId }: HeroProps) {
  const { targetYear, lackingElement } = calculation;
  const tiles = [
    { label: `${targetYear.year}년 흐름 점수`, value: `${targetYear.flowScore}점` },
    { label: '가장 좋은 달', value: `${targetYear.bestMonth}월` },
    {
      label: concernCategory ? bestPeriodLabel(concernCategory) : '가장 좋은 시기',
      value: monthPeriod(targetYear.bestPeriod),
    },
    { label: '비어 있는 기운', value: ELEMENT_NAME[lackingElement] },
  ];

  return (
    // 위는 고정된 Top Bar 자리다.
    <div data-section="hide-bar" className="flex min-h-screen-safe flex-col pt-13.5 pb-7">
      <div className="flex flex-col items-center gap-6">
        <m.div {...riseIn(0)}>
          <Stone type="gemLarge" className="w-[171px]" />
        </m.div>
        {/* Figma 360:2768: 이름 → 제목 10px, 제목 → 요약 16px */}
        <div className="flex flex-col gap-4 text-center">
          <div className="flex flex-col gap-2.5">
            <m.p {...riseIn(1)} className="text-body-lg text-label-alternative">
              {name ? `${name}님의 원석은` : '나의 원석은'}
            </m.p>
            <m.h1 {...riseIn(2)} className="text-display text-balance">
              {gem ? `${gem.title}이에요` : '나의 사주 결과'}
            </m.h1>
          </div>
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
        {/* 화살표 색은 테마의 제목색을 따른다 (SVG 는 모양만 쓴다). */}
        <m.span
          animate={{ y: [0, 8, 0] }}
          transition={{ duration: 0.9, ease: 'easeInOut', repeat: 2, repeatDelay: 0.4, delay: 1.2 }}
          className="h-9 w-6 bg-label-strong"
          style={{ mask: `url(${chevronsDown.src}) center / contain no-repeat` }}
        />
      </m.a>
    </div>
  );
}
