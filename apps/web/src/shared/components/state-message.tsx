import type { ButtonHTMLAttributes, ReactNode } from 'react';

type StateMessageProps = {
  title: string;
  description?: string;
  /** 다시 시도, 이동 버튼 등 */
  action?: ReactNode;
  role?: 'alert' | 'status';
};

/** 데이터가 없거나 실패했을 때 화면 가운데 보여주는 안내 (Figma `State View`) */
export function StateMessage({ title, description, action, role = 'status' }: StateMessageProps) {
  return (
    <div
      role={role}
      className="flex flex-1 flex-col items-center justify-center gap-5 py-16 text-center"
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

/** 안내 아래에 두는 알약형 버튼 (State View 의 `Button`) */
export function StateMessageButton({
  type = 'button',
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      type={type}
      className="h-11 rounded-full bg-surface-card-strong px-6 text-body-md-strong text-label-strong transition-colors active:bg-surface-selected active:text-label-inverse disabled:opacity-40"
      {...props}
    />
  );
}
