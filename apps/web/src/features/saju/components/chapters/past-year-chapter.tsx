import type { MonthPeriod, PastYearCard, YearFlowResult } from '@moun/api/server';

import { Card } from '@/shared/components/ui/card';

import { ChapterLabel, ChapterPage, ChapterTitle } from '../chapter';
import { InfoRows } from '../info-rows';
import { MonthlyBars } from '../monthly-bars';

type PastYearChapterProps = { id: string; flow: YearFlowResult; card?: PastYearCard };

export function PastYearChapter({ id, flow, card }: PastYearChapterProps) {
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
        {card?.lowestMonthNote && <p className="text-body-lg">{card.lowestMonthNote}</p>}
      </ChapterPage>
      <ChapterPage label="지난 한 해">
        {card?.energyTitle && <ChapterTitle>{card.energyTitle}</ChapterTitle>}
        <Card className="flex flex-col gap-3 p-5">
          {card?.incomingEnergy && (
            <>
              <ChapterLabel>{flow.year}년에 들어온 기운</ChapterLabel>
              <h4 className="text-title-lg">{card.incomingEnergy.name}</h4>
              <p className="text-body-lg">{card.incomingEnergy.description}</p>
              <div aria-hidden className="h-px bg-line-normal" />
            </>
          )}
          <InfoRows
            density="compact"
            divided={false}
            rows={[
              { label: '가장 무거웠던 시기', value: pastPeriod(flow.lowestPeriod) },
              { label: '그나마 숨 쉰 시기', value: pastPeriod(flow.bestPeriod), accent: true },
            ]}
          />
        </Card>
      </ChapterPage>
    </>
  );
}

/** Ch1은 Figma처럼 시작 달과 끝 달에 모두 '월'을 붙인다. Hero 타일은 표기가 달라 `monthPeriod`를 쓴다. */
function pastPeriod({ startMonth, endMonth }: MonthPeriod) {
  return startMonth === endMonth ? `${startMonth}월` : `${startMonth}월 – ${endMonth}월`;
}
