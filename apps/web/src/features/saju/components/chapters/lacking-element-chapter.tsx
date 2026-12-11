import type { CalculationResult, LackingElementCard } from '@moun/api/server';

import { Card } from '@/shared/components/ui/card';
import { ELEMENT_NAME, withParticle } from '@/shared/utils/element';

import { Chapter, ChapterLabel, ChapterTitle } from '../chapter';
import { ElementBars } from '../element-bars';

export function LackingElementChapter({
  id,
  calculation,
  card,
}: {
  id: string;
  calculation: CalculationResult;
  card?: LackingElementCard;
}) {
  const { lackingElement, fiveElements } = calculation;
  const name = ELEMENT_NAME[lackingElement];
  return (
    <Chapter id={id} label="부족한 기운">
      <ChapterTitle>{withParticle(name, '이', '가')} 비어 있어요</ChapterTitle>
      <Card className="p-5">
        <ElementBars counts={fiveElements} lacking={lackingElement} />
      </Card>
      {card && (
        <Card className="flex flex-col gap-2 p-5">
          <ChapterLabel as="h4">{withParticle(name, '을', '를')} 채우는 법</ChapterLabel>
          <p className="text-body-md">{card.effect}</p>
          <p className="text-body-md">{card.action}</p>
        </Card>
      )}
    </Chapter>
  );
}
