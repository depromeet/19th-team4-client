import type { ReactNode } from 'react';

import { cn } from '@/shared/utils/cn';

import { Icon } from './icon';

type MissionState = 'default' | 'completed' | 'locked' | 'error';

const labels: Record<MissionState, string> = {
  default: '완료',
  completed: '완료됨',
  locked: '알림 받기',
  error: '다시 시도',
};

export function MissionCard({
  title,
  label = '오늘의 개운 법',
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
        'relative flex min-h-16 items-center gap-3 rounded-full border py-2 pr-2.5 pl-3 motion-safe:transition-colors',
        state === 'error'
          ? 'border-status-negative bg-status-negative-bg'
          : 'border-line-outline bg-background-card',
      )}
    >
      <div
        aria-hidden
        className={cn(
          'grid size-9 shrink-0 place-items-center rounded-full text-body-md-strong text-label-normal',
          state === 'error' ? 'bg-background-card-strong' : 'bg-background-raised',
        )}
      >
        {state === 'locked' ? (
          <Icon name="lock" size={18} className="text-label-strong" />
        ) : state === 'error' ? (
          <Icon name="exclamation-circle" size={18} className="text-status-negative" />
        ) : (
          badge
        )}
      </div>
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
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
            'cursor-pointer focus-visible:outline-none disabled:cursor-not-allowed',
            'after:absolute after:inset-0 after:rounded-full focus-visible:after:outline-2 focus-visible:after:outline-offset-2 focus-visible:after:outline-line-focus',
            'flex min-h-10 shrink-0 items-center gap-1 rounded-full px-3.5 text-body-md-strong active:opacity-80 disabled:opacity-40 motion-safe:transition-opacity',
            state === 'error' ? 'bg-background-card-strong' : 'bg-button-normal text-label-inverse',
          )}
        >
          {labels[state]}
        </button>
      )}
    </div>
  );
}
