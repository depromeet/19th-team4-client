import type { CalculationResult, LackingElementCard, ScreenNotice } from '@moun/api/server';

import { Card } from '@/shared/components/ui/card';
import { ELEMENT_NAME, withParticle } from '@/shared/utils/element';

import lock from '../../assets/lock.svg';
import { BulletList } from '../bullet-list';
import { ChapterLabel, ChapterPage, ChapterTitle } from '../chapter';
import { ElementBars } from '../element-bars';
import { InfoRows } from '../info-rows';
import { ResultNotices } from '../result-notices';

type LackingElementChapterProps = {
  name?: string;
  calculation: CalculationResult;
  card?: LackingElementCard;
  notices?: ScreenNotice[] | null;
  /** 소원을 빌기 전이면 채우는 법을 가려 둔 채 보여 준다. */
  canChooseWish: boolean;
};

export function LackingElementChapter({
  name,
  calculation,
  card,
  notices,
  canChooseWish,
}: LackingElementChapterProps) {
  const { lackingElement, fiveElements } = calculation;
  const element = ELEMENT_NAME[lackingElement];
  const subject = withParticle(element, '이', '가');
  const effects = card?.effects ?? (card ? [card.effect] : []);
  const remedyRows = card ? remedyInfoRows(card) : [];
  return (
    <>
      <ChapterPage label="부족한 기운" hideBar>
        <ChapterTitle>
          {fiveElements[lackingElement]
            ? `${subject} 비어 있어요`
            : `${name ? `${name}님에겐\n` : ''}${subject} 하나도 없어요`}
        </ChapterTitle>
        {card?.meaning && <p className="text-body-lg">{card.meaning}</p>}
        <Card className="p-5">
          <ElementBars counts={fiveElements} lacking={lackingElement} />
        </Card>
        <ResultNotices notices={notices} target="calculation.fiveElements" />
        <p className="text-body-lg">
          {withParticle(element, '은', '는')} 하루아침에 채워지지 않아요. 돌탑에 돌을 하나씩 올릴
          때마다 조금씩 채워져요.
        </p>
      </ChapterPage>
      {card && (
        <ChapterPage label="부족한 기운" hideBar>
          <ChapterTitle>{subject} 비어 있으면 이런 일이 생겨요</ChapterTitle>
          <BulletList items={effects} dot="cream" spacing="tight" />
          {/* 다시 보기에서는 채우는 법 카드를 숨긴다. */}
          {canChooseWish && (
            <Card className="flex flex-col gap-3.5 p-5">
              <ChapterLabel as="h4">{withParticle(element, '을', '를')} 채우는 법</ChapterLabel>
              <div inert className="[&_:is(dt,dd)]:blur-[3px] [&_dd]:text-title-sm">
                <InfoRows rows={remedyRows} />
              </div>
              <p className="mt-4 flex items-center gap-2 rounded-16 bg-background-card px-3.5 py-3 text-body-sm">
                {/* 아이콘 색은 테마의 보조 글자색을 따른다 (SVG 는 모양만 쓴다). */}
                <span
                  aria-hidden
                  className="h-[15px] w-3 shrink-0 bg-label-alternative"
                  style={{ mask: `url(${lock.src}) center / contain no-repeat` }}
                />
                소원을 빌면, 미션으로 매일 하나씩 알려드려요
              </p>
            </Card>
          )}
        </ChapterPage>
      )}
    </>
  );
}

/** 새 처방 카드가 없으면 라이브 `action`만 보여 주고, 색·시간은 있을 때만 넣는다 */
function remedyInfoRows(card: LackingElementCard) {
  return [
    card.remedy?.color ? { label: '색', value: card.remedy.color } : undefined,
    card.remedy?.time ? { label: '시간', value: card.remedy.time } : undefined,
    { label: '행동', value: card.remedy?.action ?? card.action },
  ].filter((row) => row !== undefined);
}
