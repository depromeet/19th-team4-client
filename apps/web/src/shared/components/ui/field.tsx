import type { ReactNode } from 'react';

import { cn } from '@/shared/utils/cn';

type FieldProps = {
  label: string;
  /** 라벨과 연결할 입력 요소 id. 없으면 라벨을 단순 텍스트로 보여준다 */
  htmlFor?: string;
  /** 라벨 요소 id. 입력 요소 대신 그룹(radiogroup 등)의 이름표로 쓸 때 aria-labelledby 로 연결한다 */
  labelId?: string;
  children: ReactNode;
  className?: string;
};

/** 입력 칸 위에 라벨을 붙이는 묶음 (Figma `Text Field` 의 Label) */
export function Field({ label, htmlFor, labelId, children, className }: FieldProps) {
  const Label = htmlFor ? 'label' : 'p';
  return (
    <div className={cn('flex w-full flex-col gap-2', className)}>
      <Label id={labelId} htmlFor={htmlFor} className="text-body-md-strong text-label-assistive">
        {label}
      </Label>
      {children}
    </div>
  );
}

type FieldHelperProps = {
  /** 왼쪽 안내 (Error 상태면 에러 문구) */
  helper?: ReactNode;
  /** 오른쪽 글자 수 (예: 13/20) */
  counter?: ReactNode;
  invalid?: boolean;
  id?: string;
};

/** 입력 칸 아래 안내와 글자 수 줄 (Figma `Text Field`, `Text Area` 의 Helper row) */
export function FieldHelper({ helper, counter, invalid, id }: FieldHelperProps) {
  return (
    <div
      className={cn(
        'flex justify-between gap-1 text-caption',
        invalid ? 'text-status-negative' : 'text-label-assistive',
      )}
    >
      <p id={id} role={invalid ? 'alert' : undefined}>
        {helper}
      </p>
      {counter !== undefined && (
        <span aria-live="polite" className="shrink-0">
          {counter}
        </span>
      )}
    </div>
  );
}
