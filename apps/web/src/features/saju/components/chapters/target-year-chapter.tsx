import type {
  HalfYearFlow,
  TargetYearCard,
  YearChangeAspect,
  YearFlowResult,
} from '@moun/api/server';

import { Card } from '@/shared/components/ui/card';
import { cn } from '@/shared/utils/cn';

import { ChapterLabel, ChapterPage } from '../chapter';
import { InfoRows } from '../info-rows';
import { MonthlyBars } from '../monthly-bars';

const CHANGE_ASPECT: Record<YearChangeAspect, string> = {
  FLOW: '흐름',
  PEOPLE: '사람',
  MIND: '마음',
};

type TargetYearChapterProps = { flow: YearFlowResult; card?: TargetYearCard };

export function TargetYearChapter({ flow, card }: TargetYearChapterProps) {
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
            // Figma 360:2918: 설명과 막대 사이 32px (gap 8 + 24)
            className="mt-6"
          />
          <ChapterLabel className="mt-3">
            {flow.bestMonth}월에 가장 높이 오르고, {flow.lowestMonth}월엔 한숨 돌려요
          </ChapterLabel>
        </Card>
        {card?.description && <p className="text-body-lg">{card.description}</p>}
      </ChapterPage>
      {card && (
        <ChapterPage>
          {card.incomingEnergy && (
            <div className="flex flex-col gap-3 py-1.5">
              <ChapterLabel>{flow.year}년에 들어오는 기운</ChapterLabel>
              <h3 className="text-title-lg">{card.incomingEnergy.name}</h3>
              <p className="text-body-lg">{card.incomingEnergy.description}</p>
            </div>
          )}
          <Card className="flex gap-6 p-5">
            {[
              halfYear(card.firstHalfFlow, card.firstHalf),
              halfYear(card.secondHalfFlow, card.secondHalf),
            ].map(({ title, description }, index) => (
              <div key={index} className="flex flex-1 flex-col gap-1.5 py-1.5">
                <ChapterLabel as="h4" className={cn(index === 0 && 'text-accent-normal')}>
                  {index ? '하반기' : '상반기'}
                </ChapterLabel>
                {title && <p className="text-title-sm">{title}</p>}
                <p className="text-body-sm text-label-alternative">{description}</p>
              </div>
            ))}
          </Card>
          <ChapterLabel>{flow.year - 1}년과 달라지는 것</ChapterLabel>
          {card.changes ? (
            <Card className="p-5">
              <InfoRows
                rows={card.changes.map(({ aspect, from, to }) => ({
                  label: CHANGE_ASPECT[aspect],
                  value: (
                    <>
                      <span className="text-label-alternative">{from} →</span> {to}
                    </>
                  ),
                  accent: true,
                }))}
              />
            </Card>
          ) : (
            <p className="text-body-lg">{card.changeFromPastYear}</p>
          )}
        </ChapterPage>
      )}
    </>
  );
}

/** 새 상·하반기 흐름이 없으면 라이브 문자열을 설명으로 쓴다 */
function halfYear(
  flow: HalfYearFlow | undefined,
  fallback: string,
): { title?: string; description: string } {
  return flow ?? { description: fallback };
}
