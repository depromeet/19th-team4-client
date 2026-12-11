'use client';

import type { SajuResult } from '@moun/api';
import { useId, useRef } from 'react';

import { useActiveSection } from '../hooks/use-active-section';
import { ElementsChapter } from './chapters/elements-chapter';
import { NatureChapter } from './chapters/nature-chapter';
import { NextYearChapter } from './chapters/next-year-chapter';
import { PastYearChapter } from './chapters/past-year-chapter';
import { TopicChapter } from './chapters/topic-chapter';
import { FloatingWishBar } from './floating-wish-bar';
import { Hero } from './hero';
import { SectionDots } from './section-dots';
import { WishInvitation } from './wish-invitation';

type SajuResultViewProps = { readingId: string; name: string; result: SajuResult };

export function SajuResultView({ readingId, name, result }: SajuResultViewProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const idPrefix = useId();
  const chapterId = (key: string) => `${idPrefix}-${key}`;
  const wishHref = `/towers/new?reading=${encodeURIComponent(readingId)}` as const;
  const { count, index } = useActiveSection(containerRef);

  return (
    <div ref={containerRef} className="flex flex-col">
      <div data-section className="pb-36">
        <Hero
          name={name}
          stone={result.stone}
          highlights={result.highlights}
          nextYear={result.nextYear.year}
          firstChapterId={chapterId('past')}
        />
      </div>
      <PastYearChapter id={chapterId('past')} pastYear={result.pastYear} />
      <NatureChapter id={chapterId('nature')} name={name} nature={result.nature} />
      <NextYearChapter id={chapterId('next-year')} nextYear={result.nextYear} />
      <TopicChapter id={chapterId('topic')} fortune={result.topicFortune} />
      <ElementsChapter
        id={chapterId('lacking')}
        elements={result.elements}
        lacking={result.highlights.lackingElement}
      />
      <WishInvitation href={wishHref} />
      <SectionDots count={count} index={index} />
      <FloatingWishBar name={name} href={wishHref} visible={index > 0} />
    </div>
  );
}
