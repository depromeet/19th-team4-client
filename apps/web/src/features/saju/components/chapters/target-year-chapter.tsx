import type { TargetYearCard, YearFlowResult } from '@moun/api/server';

import { Card } from '@/shared/components/ui/card';

import { ChapterLabel, ChapterPage } from '../chapter';
import { MonthlyBars } from '../monthly-bars';

export function TargetYearChapter({ flow, card }: { flow: YearFlowResult; card?: TargetYearCard }) {
  return (
    <>
      <ChapterPage label={`${flow.year}년`}>
        <Card className="flex flex-col gap-2 p-6">
          {card?.motto && (
            <>
              <ChapterLabel>{flow.year}년을 관통하는 말</ChapterLabel>
              <h3 className="text-display">{card.motto}</h3>
            </>
          )}
          {card && <p className="text-body-lg">{card.summary}</p>}
          <MonthlyBars
            aria-label={`${flow.year}년 월별 흐름`}
            values={flow.monthlyScores}
            highlightMonth={flow.bestMonth}
            tone="accent"
          />
          <ChapterLabel className="mt-3">
            {flow.bestMonth}월에 가장 높이 오르고, {flow.lowestMonth}월엔 한숨 돌려요
          </ChapterLabel>
        </Card>
        {card?.description && <p className="text-body-lg">{card.description}</p>}
      </ChapterPage>
      {card && (
        <ChapterPage>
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
          <ChapterLabel>{flow.year - 1}년과 달라지는 것</ChapterLabel>
          <p className="text-body-lg">{card.changeFromPastYear}</p>
        </ChapterPage>
      )}
    </>
  );
}
