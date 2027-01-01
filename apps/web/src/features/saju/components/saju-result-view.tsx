'use client';

import type { SajuAnalysisRequestConcernCategory, SajuAnalysisResult } from '@moun/api/server';
import { useId, useRef } from 'react';

import { useActiveSection } from '../hooks/use-active-section';
import { CONCERN_LABEL, concernLabelFromTiming } from '../utils/topic';
import { LackingElementChapter } from './chapters/lacking-element-chapter';
import { BasicChapter } from './chapters/basic-chapter';
import { TargetYearChapter } from './chapters/target-year-chapter';
import { PastYearChapter } from './chapters/past-year-chapter';
import { ConcernChapter } from './chapters/concern-chapter';
import { FloatingWishBar } from './floating-wish-bar';
import { Hero } from './hero';
import { ResultNotices } from './result-notices';
import { SectionDots } from './section-dots';
import { StackingGuide } from './stacking-guide';
import { WishInvitation } from './wish-invitation';

type SajuResultViewProps = {
  demoId?: string;
  name?: string;
  result: SajuAnalysisResult;
  /** 고른 고민 분야. 모르면 결과 문구에서 찾는다. */
  concernCategory?: SajuAnalysisRequestConcernCategory;
  /** 다시 보기처럼 이미 소원을 빈 뒤면 false */
  canChooseWish?: boolean;
};

export function SajuResultView({
  demoId,
  name,
  result,
  concernCategory,
  canChooseWish = true,
}: SajuResultViewProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const firstChapterId = useId();
  const wishHref = demoId
    ? (`/towers/new?reading=${encodeURIComponent(demoId)}` as const)
    : '/towers/new';
  const { calculation, cards } = result;
  // 첫 화면(index 0) 다음부터 장마다 두 페이지, 마지막은 소원 빌기 페이지다.
  const { count, index, hideBar } = useActiveSection(containerRef);

  return (
    <div ref={containerRef} className="flex flex-col">
      <Hero
        name={name}
        gem={result.gem}
        calculation={calculation}
        timing={cards?.concern.timing}
        notices={result.notices}
        firstChapterId={firstChapterId}
      />
      <ResultNotices
        className="px-5"
        notices={result.notices}
        excludeTargets={['hero', 'calculation.fiveElements']}
      />
      <PastYearChapter id={firstChapterId} flow={calculation.pastYear} card={cards?.pastYear} />
      {cards && <BasicChapter card={cards.basic} dayMaster={calculation.dayMaster} name={name} />}
      <TargetYearChapter flow={calculation.targetYear} card={cards?.targetYear} />
      {cards && (
        <ConcernChapter
          label={
            concernCategory
              ? CONCERN_LABEL[concernCategory]
              : (concernLabelFromTiming(cards.concern.timing?.label) ?? '고민 분야')
          }
          card={cards.concern}
          quarterScores={calculation.targetYear.quarterScores}
        />
      )}
      <LackingElementChapter
        name={name}
        calculation={calculation}
        card={cards?.lackingElement}
        notices={result.notices}
        canChooseWish={canChooseWish}
      />
      {canChooseWish ? <WishInvitation href={wishHref} /> : <StackingGuide name={name} />}
      {/* 점은 첫 화면을 빼고 센다. */}
      <SectionDots count={count - 1} index={index - 1} />
      {/* Ch1~Ch4 에서만 보인다. (첫 화면, Ch5, 마지막 페이지는 data-section="hide-bar") */}
      {canChooseWish && <FloatingWishBar name={name} href={wishHref} visible={!hideBar} />}
    </div>
  );
}
