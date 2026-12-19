import type { CalculationResult, LackingElementCard } from '@moun/api/server';

import { Card } from '@/shared/components/ui/card';
import { ELEMENT_NAME, withParticle } from '@/shared/utils/element';

import { ChapterLabel, ChapterPage, ChapterTitle } from '../chapter';
import { ElementBars } from '../element-bars';

export function LackingElementChapter({
  name,
  calculation,
  card,
}: {
  name?: string;
  calculation: CalculationResult;
  card?: LackingElementCard;
}) {
  const { lackingElement, fiveElements } = calculation;
  const element = ELEMENT_NAME[lackingElement];
  const subject = withParticle(element, '이', '가');
  return (
    <>
      <ChapterPage label="부족한 기운" hideBar>
        <ChapterTitle>
          {fiveElements[lackingElement]
            ? `${subject} 비어 있어요`
            : `${name ? `${name}님에겐\n` : ''}${subject} 하나도 없어요`}
        </ChapterTitle>
        <Card className="p-5">
          <ElementBars counts={fiveElements} lacking={lackingElement} />
        </Card>
      </ChapterPage>
      {card && (
        <ChapterPage label="부족한 기운" hideBar>
          <ChapterTitle>{subject} 비어 있으면 이런 일이 생겨요</ChapterTitle>
          <p className="text-body-lg">{card.effect}</p>
          <Card className="flex flex-col gap-2 p-5">
            <ChapterLabel as="h4">{withParticle(element, '을', '를')} 채우는 법</ChapterLabel>
            <p className="text-body-md">{card.action}</p>
          </Card>
        </ChapterPage>
      )}
    </>
  );
}
