import type { ReactNode } from 'react';

import { cn } from '@/shared/utils/cn';

import { Icon } from './icon';

type MissionState = 'default' | 'completed' | 'locked' | 'error';

const labels: Record<MissionState, string> = {
  default: '완료',
  completed: '완료됨',
  locked: '알림 받기',
  error: '다시',
};

export function MissionCard({
  title,
  label = '오늘의 개운법',
  state = 'default',
  badge,
  onAction,
}: {
  title: string;
  label?: string;
  state?: MissionState;
  badge?: ReactNode;
  onAction?: () => void;
}) {
  return (
    <div
      className={cn(
        'flex min-h-16 items-center gap-3 rounded-[32px] border px-3 py-2 motion-safe:transition-colors',
        state === 'error'
          ? 'border-status-negative bg-status-negative-bg'
          : 'border-line-outline bg-background-card',
      )}
    >
      <div
        aria-hidden
        className="grid size-9 shrink-0 place-items-center rounded-full bg-background-card-strong text-label-alternative"
      >
        {state === 'locked' ? (
          <Icon name="lock" size={18} />
        ) : state === 'error' ? (
          <Icon name="exclamation-circle" size={18} />
        ) : (
          badge
        )}
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-caption text-label-assistive">{label}</p>
        <p className={cn('text-body-md-strong', state === 'completed' && 'text-label-assistive')}>
          {title}
        </p>
      </div>
      {state === 'completed' ? (
        <span className="flex shrink-0 items-center gap-1 rounded-full bg-background-card-strong px-3 py-2 text-body-md-strong text-label-alternative">
          <Icon name="check" size={18} />
          {labels[state]}
        </span>
      ) : (
        <button
          type="button"
          onClick={onAction}
          disabled={!onAction}
          className={cn(
            'cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-line-focus disabled:cursor-not-allowed aria-disabled:cursor-not-allowed',
            'flex min-h-10 shrink-0 items-center gap-1 rounded-full px-3 text-body-md-strong active:opacity-80 disabled:opacity-40 motion-safe:transition-opacity',
            state === 'default'
              ? 'bg-button-normal text-label-inverse'
              : 'bg-background-card-strong',
          )}
        >
          {state === 'error' && <Icon name="refresh" size={18} />}
          {labels[state]}
        </button>
      )}
    </div>
  );
}
