import type { PastYearCard, YearFlowResult } from '@moun/api/server';

import { Card } from '@/shared/components/ui/card';

import { monthPeriod } from '../../utils/month-period';
import { ChapterLabel, ChapterPage, ChapterTitle } from '../chapter';
import { InfoRows } from '../info-rows';
import { MonthlyBars } from '../monthly-bars';

export function PastYearChapter({
  id,
  flow,
  card,
}: {
  id: string;
  flow: YearFlowResult;
  card?: PastYearCard;
}) {
  return (
    <>
      <ChapterPage id={id} label="지난 한 해">
        {card && (
          <>
            <ChapterTitle>{card.title}</ChapterTitle>
            <p className="text-body-lg">{card.description}</p>
          </>
        )}
        <Card className="flex flex-col gap-5 p-5">
          <div className="flex items-start justify-between">
            <ChapterLabel>{flow.year}년 마음 날씨</ChapterLabel>
            <p className="text-body-sm">가장 낮았던 달 · {flow.lowestMonth}월</p>
          </div>
          <MonthlyBars
            aria-label={`${flow.year}년 월별 흐름`}
            values={flow.monthlyScores}
            highlightMonth={flow.lowestMonth}
            tone="strong"
          />
        </Card>
      </ChapterPage>
      <ChapterPage label="지난 한 해">
        <Card className="p-5">
          <InfoRows
            density="compact"
            rows={[
              { label: '가장 무거웠던 시기', value: monthPeriod(flow.lowestPeriod) },
              { label: '그나마 숨 쉰 시기', value: monthPeriod(flow.bestPeriod), accent: true },
            ]}
          />
        </Card>
      </ChapterPage>
    </>
  );
}
