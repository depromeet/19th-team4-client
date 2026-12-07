import type { ReactNode } from 'react';

import { cn } from '@/shared/utils/cn';

type FieldProps = {
  label: string;
  /** 라벨과 연결할 입력 요소 id. 없으면 라벨을 단순 텍스트로 보여준다 */
  htmlFor?: string;
  children: ReactNode;
  className?: string;
};

/** 입력 칸 위에 라벨을 붙이는 묶음 (Figma `Field / 이름`, `Field / 생년월일`, `Field / 성별`) */
export function Field({ label, htmlFor, children, className }: FieldProps) {
  const labelClass = 'text-sm leading-[1.2] font-semibold text-cream/45';

  return (
    <div className={cn('flex w-full flex-col gap-2', className)}>
      {htmlFor ? (
        <label htmlFor={htmlFor} className={labelClass}>
          {label}
        </label>
      ) : (
        <p className={labelClass}>{label}</p>
      )}
      {children}
    </div>
  );
}
