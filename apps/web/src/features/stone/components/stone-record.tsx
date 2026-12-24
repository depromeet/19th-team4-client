import { ScrollArea } from '@base-ui/react/scroll-area';
import type { Mission } from '@moun/api/server';
import type { ComponentPropsWithRef } from 'react';

import { Skeleton } from '@/shared/components/ui/skeleton';
import { cn } from '@/shared/utils/cn';

import styles from './stone-record.module.css';

const recordDate = new Intl.DateTimeFormat('ko-KR', {
  year: '2-digit',
  month: 'long',
  day: 'numeric',
  timeZone: 'UTC',
});

type StoneRecordProps = Pick<ComponentPropsWithRef<'section'>, 'ref' | 'style' | 'inert'> & {
  id: string;
  detail: Mission | undefined;
  pending: boolean;
  onRetry: () => void;
};

export function StoneRecord({ detail, pending, onRetry, ...sectionProps }: StoneRecordProps) {
  return (
    <section
      {...sectionProps}
      aria-label="돌 기록"
      aria-live="polite"
      className={cn(
        styles.record,
        'absolute left-1/2 z-60 flex -translate-x-1/2 flex-col text-body-md',
      )}
    >
      <div
        aria-hidden
        className={cn(
          styles.surface,
          'absolute inset-0 rounded-t-3xl bg-background-card backdrop-blur-[25px]',
        )}
      />
      <div className="relative flex min-h-0 flex-1 flex-col justify-between gap-3 [@media(max-height:500px)]:gap-1">
        {pending ? (
          <div role="status" aria-label="기록을 불러오는 중" className="flex flex-col gap-3">
            <Skeleton className="w-24" />
            <Skeleton className="h-[54px] max-w-none rounded-12" />
          </div>
        ) : !detail ? (
          <div role="alert">
            기록을 불러오지 못했어요
            <button type="button" className="ml-3 min-h-11 underline" onClick={onRetry}>
              다시 시도
            </button>
          </div>
        ) : (
          <RecordContent detail={detail} />
        )}
      </div>
    </section>
  );
}

function RecordContent({ detail }: { detail: Mission }) {
  return (
    <>
      <time className="shrink-0 text-label-assistive" dateTime={detail.date}>
        {recordDate.format(new Date(detail.date))}
      </time>
      {detail.record?.trim() && (
        <ScrollArea.Root className={styles.body}>
          <ScrollArea.Viewport className="h-full overscroll-contain" style={{ overflow: 'auto' }}>
            <ScrollArea.Content
              render={<p />}
              className="pr-3 text-body-lg leading-[25px] wrap-anywhere whitespace-pre-wrap"
            >
              {detail.record}
            </ScrollArea.Content>
          </ScrollArea.Viewport>
          <ScrollArea.Scrollbar className="z-10 w-3 px-1">
            <ScrollArea.Thumb className="rounded-full bg-[rgb(128_128_128/50%)]" />
          </ScrollArea.Scrollbar>
        </ScrollArea.Root>
      )}
      <div
        className={cn(
          styles.mission,
          'flex shrink-0 items-center gap-2.5 rounded-12 bg-background-dim px-4 py-[18px] min-[402px]:pr-[39px] [@media(max-height:500px)]:py-2',
        )}
      >
        <span className="shrink-0 text-label-alternative">개운법</span>
        <span aria-hidden className="h-3.5 w-px shrink-0 bg-label-alternative" />
        <p>{detail.name}</p>
      </div>
    </>
  );
}
