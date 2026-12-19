import { Fragment, type ReactNode } from 'react';

import { cn } from '@/shared/utils/cn';

type InfoRow = { label: string; value: ReactNode; accent?: boolean };

const GAP = { normal: 'gap-3.5', compact: 'gap-3' } as const;

type InfoRowsProps = {
  rows: readonly InfoRow[];
  density?: keyof typeof GAP;
  /** Ch1 두 번째 장처럼 행 사이 구분선이 없는 곳은 false */
  divided?: boolean;
};

/** 왼쪽에 라벨, 오른쪽에 값을 둔 행 목록. 기본은 행 사이를 구분선으로 나눈다. */
export function InfoRows({ rows, density = 'normal', divided = true }: InfoRowsProps) {
  return (
    <dl className={cn('flex flex-col', GAP[density])}>
      {rows.map(({ label, value, accent }, index) => (
        <Fragment key={label}>
          {divided && index > 0 && <div aria-hidden className="h-px bg-line-normal" />}
          <div className="flex items-center justify-between gap-3">
            <dt className="text-body-md text-label-alternative">{label}</dt>
            <dd className={cn('text-right text-body-lg', accent && 'text-accent-normal')}>
              {value}
            </dd>
          </div>
        </Fragment>
      ))}
    </dl>
  );
}
