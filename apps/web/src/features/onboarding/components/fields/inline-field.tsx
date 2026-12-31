import { useId, type ComponentProps, type ReactNode } from 'react';

import { FieldHelper } from '@/shared/components/ui/field';

type InlineFieldProps = Omit<ComponentProps<'input'>, 'aria-label'> & {
  /** 질문이 이름표를 대신하므로 화면에는 보이지 않는다 */
  label: string;
  /** 입력값 옆에 나란히 두는 선택지 */
  trailing: ReactNode;
  error?: string;
};

/** 상자 없이 큰 글자로 바로 입력하는 칸 */
export function InlineField({ label, trailing, error, ...props }: InlineFieldProps) {
  const helperId = useId();
  return (
    <div className="flex flex-col gap-2">
      <div className="flex min-h-10 items-center gap-1.5">
        <input
          aria-label={label}
          aria-invalid={!!error}
          aria-describedby={error ? helperId : undefined}
          className="min-w-0 flex-1 bg-transparent text-[1.375rem] leading-7.5 font-semibold tracking-[-0.02em] text-label-strong caret-label-strong outline-none placeholder:text-label-assistive"
          {...props}
        />
        {/* 선택지를 눌러도 입력칸의 포커스(키보드)를 지킨다 */}
        <div onMouseDown={(event) => event.preventDefault()}>{trailing}</div>
      </div>
      {error && <FieldHelper id={helperId} invalid helper={error} />}
    </div>
  );
}
