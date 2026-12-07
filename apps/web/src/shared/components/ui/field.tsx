import type { ReactNode } from 'react';

import { cn } from '@/shared/utils/cn';

type FieldProps = {
  label: string;
  /** 라벨과 연결할 입력 요소 id. 없으면 라벨을 단순 텍스트로 보여준다 */
  htmlFor?: string;
  children: ReactNode;
  className?: string;
};

/** 입력 칸 위에 라벨을 붙이는 묶음 (Figma `Text Field` 의 Label) */
export function Field({ label, htmlFor, children, className }: FieldProps) {
  const Label = htmlFor ? 'label' : 'p';
  return (
    <div className={cn('flex w-full flex-col gap-2', className)}>
      <Label htmlFor={htmlFor} className="text-body-md-strong text-label-assistive">
        {label}
      </Label>
      {children}
    </div>
  );
}
