import type { ConcernCard } from '@moun/api/server';

import { Card } from '@/shared/components/ui/card';
import { cn } from '@/shared/utils/cn';

import { Chapter, ChapterLabel, ChapterTitle } from '../chapter';

export function ConcernChapter({
  id,
  card,
  quarterScores,
}: {
  id: string;
  card: ConcernCard;
  quarterScores: number[];
}) {
  const bestQuarter = quarterScores.indexOf(Math.max(...quarterScores));
  return (
    <Chapter id={id} label="고민 분야">
      <ChapterTitle>고민 분야의 흐름</ChapterTitle>
      <p className="text-body-lg text-label-normal">{card.overview}</p>
      <ChapterLabel>시기별 흐름</ChapterLabel>
      <Card className="p-2">
        <ol className="flex flex-col gap-1">
          {card.quarterlyGuidance.map((description, index) => (
            <li
              key={index}
              className={cn(
                'flex flex-col gap-1 rounded-16 p-3.5',
                index === bestQuarter && 'bg-background-card-strong',
              )}
            >
              <h4 className="text-body-lg font-bold">{index + 1}분기</h4>
              <p className="text-body-sm text-label-alternative">{description}</p>
            </li>
          ))}
        </ol>
      </Card>
      <Card className="flex flex-col gap-2.5 p-5">
        <ChapterLabel as="h4">하면 좋은 것</ChapterLabel>
        <p className="text-body-md">{card.pursue.join(', ')}</p>
        <div aria-hidden className="h-px bg-line-normal" />
        <ChapterLabel as="h4">조심할 것</ChapterLabel>
        <p className="text-body-md">{card.avoid.join(', ')}</p>
      </Card>
    </Chapter>
  );
}
