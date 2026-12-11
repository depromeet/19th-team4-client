import type { PastYearCard, YearFlowResult } from '@moun/api/server';

import { Card } from '@/shared/components/ui/card';

import { monthPeriod } from '../../utils/month-period';
import { Chapter, ChapterLabel, ChapterTitle } from '../chapter';
import { Divider } from '../divider';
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
    <Chapter id={id} label="지난 한 해">
      {card && (
        <>
          <ChapterTitle>{card.title}</ChapterTitle>
          <p className="text-body-lg text-label-normal">{card.description}</p>
        </>
      )}
      <Card className="flex flex-col gap-5 p-5">
        <div className="flex items-start justify-between">
          <ChapterLabel>{flow.year}년 월별 흐름</ChapterLabel>
          <p className="text-body-sm font-semibold text-label-normal">
            가장 낮았던 달 · {flow.lowestMonth}월
          </p>
        </div>
        <MonthlyBars
          aria-label={`${flow.year}년 월별 흐름`}
          values={flow.monthlyScores}
          highlightMonth={flow.lowestMonth}
          tone="strong"
        />
        <InfoRows
          density="compact"
          rows={[
            { label: '가장 무거웠던 시기', value: monthPeriod(flow.lowestPeriod) },
            { label: '가장 좋았던 시기', value: monthPeriod(flow.bestPeriod), accent: true },
          ]}
        />
      </Card>
    </Chapter>
  );
}
