import type { SajuResultPastYear } from '@moun/api';

import { Card } from '@/shared/components/ui/card';

import { Chapter, ChapterLabel, ChapterTitle } from '../chapter';
import { InfoRows } from '../info-rows';
import { MonthlyBars } from '../monthly-bars';

export function PastYearChapter({ id, pastYear }: { id: string; pastYear: SajuResultPastYear }) {
  return (
    <Chapter id={id} label="지난 한 해">
      <ChapterTitle>{pastYear.title}</ChapterTitle>
      <p className="text-body-lg text-label-normal">{pastYear.description}</p>
      <Card className="flex flex-col gap-5 p-5">
        <div className="flex items-start justify-between">
          <ChapterLabel>{pastYear.year}년 마음 날씨</ChapterLabel>
          <p className="text-body-sm font-semibold text-label-normal">
            가장 낮았던 달 · {pastYear.lowestMonth}월
          </p>
        </div>
        <MonthlyBars
          aria-label={`${pastYear.year}년 월별 마음 날씨`}
          values={pastYear.moodByMonth}
          highlightMonth={pastYear.lowestMonth}
          tone="strong"
        />
      </Card>
      <p className="text-body-lg text-label-normal">{pastYear.moodNote}</p>
      <Card className="flex flex-col gap-3 p-5">
        <ChapterLabel>{pastYear.year}년에 들어온 기운</ChapterLabel>
        <h3 className="text-title-lg">{pastYear.energy.name}</h3>
        <p className="text-body-lg text-label-normal">{pastYear.energy.description}</p>
        <div aria-hidden className="h-px bg-line-normal" />
        <InfoRows
          density="compact"
          rows={[
            { label: '가장 무거웠던 시기', value: pastYear.heaviestPeriod },
            { label: '그나마 숨 쉰 시기', value: pastYear.easiestPeriod, accent: true },
          ]}
        />
      </Card>
    </Chapter>
  );
}
