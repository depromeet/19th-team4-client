import type { SajuResultNextYear } from '@moun/api';

import { Card } from '@/shared/components/ui/card';
import { cn } from '@/shared/utils/cn';

import { Chapter, ChapterLabel } from '../chapter';
import { InfoRows } from '../info-rows';
import { MonthlyBars } from '../monthly-bars';

export function NextYearChapter({ id, nextYear }: { id: string; nextYear: SajuResultNextYear }) {
  return (
    <Chapter id={id} label={`${nextYear.year}년`}>
      <Card className="flex flex-col gap-2 p-6">
        <ChapterLabel>{nextYear.year}년을 관통하는 말</ChapterLabel>
        <h3 className="text-display">{nextYear.keyword}</h3>
        <p className="text-body-lg text-label-normal">{nextYear.keywordDescription}</p>
        <MonthlyBars
          aria-label={`${nextYear.year}년 월별 흐름`}
          values={nextYear.flowByMonth}
          highlightMonth={nextYear.peakMonth}
          tone="accent"
        />
        <p className="mt-1 text-body-sm text-label-alternative">{nextYear.flowNote}</p>
      </Card>
      <p className="text-body-lg text-label-normal">{nextYear.flowDescription}</p>

      <div className="flex flex-col gap-3 py-1.5">
        <ChapterLabel>{nextYear.year}년에 들어오는 기운</ChapterLabel>
        <h3 className="text-title-lg">{nextYear.energy.name}</h3>
        <p className="text-body-lg text-label-normal">{nextYear.energy.description}</p>
      </div>

      <Card className="flex gap-6 p-5">
        {nextYear.halves.map((half, index) => (
          <div key={half.label} className="flex flex-1 flex-col gap-1.5 py-1.5">
            <p
              className={cn(
                'text-body-sm font-semibold',
                index === 0 ? 'text-accent-cyan' : 'text-label-alternative',
              )}
            >
              {half.label}
            </p>
            <h4 className="text-title-sm font-bold">{half.title}</h4>
            <p className="text-body-sm text-label-alternative">{half.description}</p>
          </div>
        ))}
      </Card>

      <ChapterLabel>{nextYear.year - 1}년과 달라지는 것</ChapterLabel>
      <Card className="p-5">
        <InfoRows
          rows={nextYear.changes.map(({ label, from, to }) => ({
            label,
            value: `${from} → ${to}`,
            accent: true,
          }))}
        />
      </Card>
    </Chapter>
  );
}
