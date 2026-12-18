import { cn } from '@/shared/utils/cn';

import { Icon } from './icon';

export type LoadingStepState = 'done' | 'progress' | 'waiting' | 'failed';

/** 라이트 Figma(1164:7648)는 진행 문구를 80% 글자색으로 쓴다. */
export function LoadingStep({ label, state }: { label: string; state: LoadingStepState }) {
  return (
    <li
      aria-current={state === 'progress' ? 'step' : undefined}
      className={cn(
        'flex min-h-11 items-center gap-3 py-[11px] text-body-lg',
        state === 'waiting'
          ? 'text-label-disabled'
          : state === 'failed'
            ? 'text-status-negative'
            : 'text-label-normal not-dark:text-label-normal/80',
      )}
    >
      {state === 'done' && (
        <span
          aria-hidden
          className="grid size-5.5 shrink-0 place-items-center rounded-full bg-label-strong text-label-inverse motion-safe:transition-[opacity,scale] motion-safe:duration-200 motion-safe:starting:scale-75 motion-safe:starting:opacity-0"
        >
          <Icon name="check" size={18} className="size-4" />
        </span>
      )}
      {state === 'failed' && <Icon name="exclamation-circle" className="size-5.5 shrink-0" />}
      {(state === 'progress' || state === 'waiting') && (
        <span
          aria-hidden
          className={cn(
            'size-5.5 shrink-0 rounded-full border-2 border-label-strong/20',
            state === 'progress' && 'animate-spin border-t-label-strong motion-reduce:animate-none',
          )}
        />
      )}
      {label}
      {state === 'done' && <span className="sr-only">(완료)</span>}
      {state === 'failed' && <span className="sr-only">(실패)</span>}
    </li>
  );
}
