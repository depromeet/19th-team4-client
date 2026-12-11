'use client';

import type { SajuAnalysisResult } from '@moun/api/server';
import { useId, useRef } from 'react';

import { useActiveSection } from '../hooks/use-active-section';
import { LackingElementChapter } from './chapters/lacking-element-chapter';
import { BasicChapter } from './chapters/basic-chapter';
import { TargetYearChapter } from './chapters/target-year-chapter';
import { PastYearChapter } from './chapters/past-year-chapter';
import { ConcernChapter } from './chapters/concern-chapter';
import { FloatingWishBar } from './floating-wish-bar';
import { Hero } from './hero';
import { SectionDots } from './section-dots';
import { WishInvitation } from './wish-invitation';

type SajuResultViewProps = {
  demoId?: string;
  name?: string;
  result: SajuAnalysisResult;
  canChooseWish?: boolean;
};

export function SajuResultView({
  demoId,
  name,
  result,
  canChooseWish = true,
}: SajuResultViewProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const idPrefix = useId();
  const chapterId = (key: string) => `${idPrefix}-${key}`;
  const wishHref = demoId
    ? (`/towers/new?reading=${encodeURIComponent(demoId)}` as const)
    : '/towers/new';
  const { calculation, cards } = result;
  const { count, index } = useActiveSection(containerRef);
  const { calculation, cards } = result;

  return (
    <div ref={containerRef} className="flex flex-col">
      <div data-section className="pb-36">
        <Hero
          name={name}
          gem={result.gem}
          calculation={calculation}
          firstChapterId={chapterId('past')}
        />
      </div>
      <PastYearChapter id={chapterId('past')} flow={calculation.pastYear} card={cards?.pastYear} />
      {cards && <BasicChapter id={chapterId('nature')} card={cards.basic} />}
      <TargetYearChapter
        id={chapterId('next-year')}
        flow={calculation.targetYear}
        card={cards?.targetYear}
      />
      {cards && (
        <ConcernChapter
          id={chapterId('topic')}
          card={cards.concern}
          quarterScores={calculation.targetYear.quarterScores}
        />
      )}
      <LackingElementChapter
        id={chapterId('lacking')}
        calculation={calculation}
        card={cards?.lackingElement}
      />
      {canChooseWish && <WishInvitation href={wishHref} />}
      <SectionDots count={count} index={index} />
      {canChooseWish && <FloatingWishBar name={name} href={wishHref} visible={index > 0} />}
    </div>
  );
}
