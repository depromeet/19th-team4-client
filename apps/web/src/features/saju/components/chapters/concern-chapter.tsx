import type { ConcernCard } from '@moun/api/server';

import { Card } from '@/shared/components/ui/card';
import { cn } from '@/shared/utils/cn';

import { BulletList } from '../bullet-list';
import { ChapterLabel, ChapterPage, ChapterTitle } from '../chapter';

type ConcernChapterProps = {
  /** 분야별 운 이름 (예: 취업운) */
  label: string;
  card: ConcernCard;
  quarterScores: number[];
};

export function ConcernChapter({ label, card, quarterScores }: ConcernChapterProps) {
  const bestQuarter = quarterScores.indexOf(Math.max(...quarterScores));
  const quarters =
    card.quarters ?? card.quarterlyGuidance.map((guidance) => ({ name: undefined, guidance }));
  const pursue = card.pursueItems ?? [card.pursue];
  const avoid = card.avoidItems ?? [card.avoid];
  return (
    <>
      <ChapterPage label={label}>
        {card.title && <ChapterTitle>{card.title}</ChapterTitle>}
        <p className="text-body-lg">{card.overview}</p>
        <ChapterLabel className="mt-6">시기별 흐름</ChapterLabel>
        <Card className="p-2">
          <ol className="flex flex-col gap-1">
            {quarters.map(({ name, guidance }, index) => {
              const isBest = index === bestQuarter;
              return (
                <li
                  key={index}
                  className={cn(
                    'flex flex-col gap-1 rounded-16 p-3.5',
                    isBest && 'bg-background-card-strong',
                  )}
                >
                  <div className="flex items-center justify-between">
                    {name ? <h4 className="text-body-lg">{name}</h4> : <span />}
                    <p
                      className={cn(
                        'text-body-sm',
                        isBest ? 'text-accent-normal' : 'text-label-alternative',
                      )}
                    >
                      {`${index * 3 + 1} – ${index * 3 + 3}월`}
                    </p>
                  </div>
                  <p className="text-body-sm text-label-alternative">{guidance}</p>
                </li>
              );
            })}
          </ol>
        </Card>
      </ChapterPage>
      <ChapterPage label={label}>
        <ChapterTitle>이건 잡고, 이건 피해요</ChapterTitle>
        <Card className="flex flex-col gap-2.5 p-5">
          <ChapterLabel as="h4">좋은 것</ChapterLabel>
          <BulletList items={pursue} dot="accent" />
          <div aria-hidden className="h-px bg-line-normal" />
          <ChapterLabel as="h4">조심할 것</ChapterLabel>
          <BulletList items={avoid} dot="cream" />
        </Card>
      </ChapterPage>
    </>
  );
}
