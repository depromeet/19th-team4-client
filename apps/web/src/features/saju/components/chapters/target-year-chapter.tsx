import type { TargetYearCard, YearFlowResult } from '@moun/api/server';

import { Card } from '@/shared/components/ui/card';

import { Chapter, ChapterLabel } from '../chapter';
import { MonthlyBars } from '../monthly-bars';

export function TargetYearChapter({
  id,
  flow,
  card,
}: {
  id: string;
  flow: YearFlowResult;
  card?: TargetYearCard;
}) {
  return (
    <Chapter id={id} label={`${flow.year}년`}>
      <Card className="flex flex-col gap-2 p-6">
        <ChapterLabel>{flow.year}년 월별 흐름</ChapterLabel>
        {card?.motto && <h3 className="text-display">{card.motto}</h3>}
        {card && <p className="text-body-lg text-label-normal">{card.summary}</p>}
        <MonthlyBars
          aria-label={`${flow.year}년 월별 흐름`}
          values={flow.monthlyScores}
          highlightMonth={flow.bestMonth}
          tone="accent"
        />
      </Card>
      {card && (
        <>
          <Card className="flex gap-6 p-5">
            <div className="flex-1 space-y-1.5">
              <ChapterLabel as="h4">상반기</ChapterLabel>
              <p className="text-body-md">{card.firstHalf.description}</p>
            </div>
            <div className="flex-1 space-y-1.5">
              <ChapterLabel as="h4">하반기</ChapterLabel>
              <p className="text-body-md">{card.secondHalf.description}</p>
            </div>
          </Card>
          <ChapterLabel>지난해와 달라지는 것</ChapterLabel>
          <p className="text-body-lg text-label-normal">{card.changeFromPastYear}</p>
          {card.description && <p className="text-body-lg text-label-normal">{card.description}</p>}
        </>
      )}
    </Chapter>
  );
}
