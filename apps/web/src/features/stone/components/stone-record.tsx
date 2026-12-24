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

function observeRecordScroll(scroller: HTMLDivElement | null) {
  const frame = scroller?.parentElement;
  const text = scroller?.firstElementChild;
  if (!scroller || !frame || !text) return;

  const updateEdges = () => {
    const { scrollTop, scrollHeight, clientHeight } = scroller;
    frame.toggleAttribute('data-more-above', scrollTop > 1);
    frame.toggleAttribute('data-more-below', scrollHeight - clientHeight - scrollTop > 1);
  };

  const observer = new ResizeObserver(updateEdges);
  observer.observe(scroller);
  observer.observe(text);
  scroller.addEventListener('scroll', updateEdges);
  return () => {
    observer.disconnect();
    scroller.removeEventListener('scroll', updateEdges);
  };
}

function RecordContent({ detail }: { detail: Mission }) {
  return (
    <>
      <time className="shrink-0 text-label-assistive" dateTime={detail.date}>
        {recordDate.format(new Date(detail.date))}
      </time>
      {detail.record?.trim() && (
        <div className={styles.body}>
          <div ref={observeRecordScroll} className={styles.scroll}>
            <p className="text-body-lg leading-[25px] wrap-anywhere whitespace-pre-wrap">
              {detail.record}
            </p>
          </div>
        </div>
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
