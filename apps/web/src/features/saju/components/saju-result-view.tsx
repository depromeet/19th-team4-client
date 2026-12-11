'use client';

import type { SajuResult } from '@moun/api';
import { useRouter } from 'next/navigation';
import { useEffect, useEffectEvent, useId, useRef } from 'react';

import { WISH_TRANSITION } from '@/shared/components/wish-transition';

import { useSectionPaging } from '../hooks/use-section-paging';
import { ElementsChapter } from './chapters/elements-chapter';
import { NatureChapter } from './chapters/nature-chapter';
import { NextYearChapter } from './chapters/next-year-chapter';
import { PastYearChapter } from './chapters/past-year-chapter';
import { TopicChapter } from './chapters/topic-chapter';
import { FloatingWishBar, WISH_COUNTDOWN_MS } from './floating-wish-bar';
import { Hero } from './hero';
import { SectionDots } from './section-dots';
import { WishInvitation } from './wish-invitation';

type SajuResultViewProps = { readingId: string; name: string; result: SajuResult };

export function SajuResultView({ readingId, name, result }: SajuResultViewProps) {
  const router = useRouter();
  const containerRef = useRef<HTMLDivElement>(null);
  const idPrefix = useId();
  const chapterId = (key: string) => `${idPrefix}-${key}`;
  const wishHref = `/towers/new?reading=${encodeURIComponent(readingId)}` as const;
  const paging = useSectionPaging(containerRef);
  const goToWish = useEffectEvent(() => {
    // 그사이 화면을 떠났거나(뒤로 가기 등) 탭이 숨겨졌으면 데려가지 않는다.
    if (document.hidden || window.location.pathname !== `/saju/${encodeURIComponent(readingId)}`)
      return;
    router.push(wishHref, { transitionTypes: [WISH_TRANSITION] });
  });
  // 마지막 안내에 닿으면 바가 카운트다운으로 바뀌고, 그사이 벗어나지 않으면 돌탑 소개로 넘어간다.
  useEffect(() => {
    if (!paging.arrived) return;
    const timer = setTimeout(goToWish, WISH_COUNTDOWN_MS);
    return () => clearTimeout(timer);
  }, [paging.arrived]);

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
      <SectionDots count={paging.count} index={paging.index} />
      <FloatingWishBar
        name={name}
        href={wishHref}
        visible={paging.index > 0}
        counting={paging.arrived}
      />
    </div>
  );
}
