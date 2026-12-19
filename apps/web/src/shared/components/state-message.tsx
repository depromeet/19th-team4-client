import type { ButtonHTMLAttributes, ReactNode } from 'react';

import { cn } from '@/shared/utils/cn';

type StateMessageProps = {
  title: string;
  description?: string;
  action?: ReactNode;
  role?: 'alert' | 'status';
  className?: string;
};

/** Figma `State View` 의 Type 별 문구 */
export const STATE_PRESETS = {
  network: {
    title: '인터넷 연결이 끊겼어요',
    description: '연결 상태를 확인한 뒤\n다시 시도해주세요',
  },
  server: {
    title: '잠시 문제가 생겼어요',
    description: '돌을 읽는 중에 오류가 났어요.\n입력한 정보는 그대로 남아 있어요.',
  },
  timeout: {
    title: '생각보다 오래 걸리고 있어요',
    description: '조금만 더 기다리거나\n다시 시도해주세요',
  },
} satisfies Record<string, Pick<StateMessageProps, 'title' | 'description'>>;

export function StateMessage({
  title,
  description,
  action,
  role = 'status',
  className,
}: StateMessageProps) {
  return (
    <div
      role={role}
      className={cn(
        'flex flex-1 flex-col items-center justify-center gap-5 py-16 text-center',
        className,
      )}
    >
      <div className="flex flex-col gap-2">
        <p className="text-title-lg">{title}</p>
        {description && (
          <p className="text-body-md whitespace-pre-line text-label-alternative">{description}</p>
        )}
      </div>
      {action}
    </div>
  );
}

export function StateMessageButton({
  type = 'button',
  className,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      type={type}
      className={cn(
        'cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-line-focus disabled:cursor-not-allowed aria-disabled:cursor-not-allowed',
        'h-11 rounded-full bg-background-card-strong px-6 text-body-md-strong text-label-strong active:bg-surface-selected active:text-label-inverse disabled:opacity-40 motion-safe:transition-colors',
        className,
      )}
      {...props}
    />
  );
}
