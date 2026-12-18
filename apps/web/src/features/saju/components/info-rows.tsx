import { Fragment, type ReactNode } from 'react';

import { cn } from '@/shared/utils/cn';

type InfoRow = { label: string; value: ReactNode; accent?: boolean };

const GAP = { normal: 'gap-3.5', compact: 'gap-3' } as const;

type InfoRowsProps = { rows: readonly InfoRow[]; density?: keyof typeof GAP };

/** 왼쪽 라벨 · 오른쪽 값이 구분선으로 나뉜 행 목록 */
export function InfoRows({ rows, density = 'normal' }: InfoRowsProps) {
  return (
    <dl className={cn('flex flex-col', GAP[density])}>
      {rows.map(({ label, value, accent }, index) => (
        <Fragment key={label}>
          {index > 0 && <div aria-hidden className="h-px bg-line-normal" />}
          <div className="flex items-center justify-between gap-3">
            <dt className="text-body-md text-label-alternative">{label}</dt>
            <dd
              className={cn(
                'text-right text-body-lg font-semibold',
                accent && 'text-accent-normal',
              )}
            >
              {value}
            </dd>
          </div>
        </Fragment>
      ))}
    </dl>
  );
}
