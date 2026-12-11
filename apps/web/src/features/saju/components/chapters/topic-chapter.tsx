import type { SajuResultTopicFortune } from '@moun/api';

import { Card } from '@/shared/components/ui/card';
import { cn } from '@/shared/utils/cn';

import { BulletList } from '../bullet-list';
import { Chapter, ChapterLabel, ChapterTitle } from '../chapter';

export function TopicChapter({ id, fortune }: { id: string; fortune: SajuResultTopicFortune }) {
  return (
    <Chapter id={id} label={fortune.label}>
      <ChapterTitle>{fortune.title}</ChapterTitle>
      <p className="text-body-lg text-label-normal">{fortune.description}</p>

      <ChapterLabel className="mt-1">시기별 흐름</ChapterLabel>
      <Card className="p-2">
        <ol className="flex flex-col gap-1">
          {fortune.periods.map((period) => (
            <li
              key={period.label}
              className={cn(
                'flex flex-col gap-1 rounded-16 p-3.5',
                period.highlighted && 'bg-surface-card-strong',
              )}
            >
              <div className="flex items-center justify-between">
                <h4 className="text-body-lg font-bold">{period.label}</h4>
                <span
                  className={cn(
                    'text-body-sm font-semibold',
                    period.highlighted ? 'text-accent-cyan' : 'text-label-assistive',
                  )}
                >
                  {period.months}
                </span>
              </div>
              <p className="text-body-sm text-label-alternative">{period.description}</p>
            </li>
          ))}
        </ol>
      </Card>

      <Card className="flex flex-col gap-2.5 p-5">
        <ChapterLabel as="h4">좋은 것</ChapterLabel>
        <BulletList items={fortune.goods} dot="accent" />
        <div aria-hidden className="h-px bg-line-normal" />
        <ChapterLabel as="h4">조심할 것</ChapterLabel>
        <BulletList items={fortune.cautions} dot="cream" />
      </Card>
    </Chapter>
  );
}
