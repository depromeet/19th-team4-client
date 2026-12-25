import { useId, type ComponentProps, type ReactNode } from 'react';

import { useKeypadDone } from '@/features/onboarding/hooks/use-keypad-done';
import { FieldHelper } from '@/shared/components/ui/field';

type InlineFieldProps = Omit<ComponentProps<'input'>, 'aria-label' | 'onBlur'> & {
  /** 질문이 이름표를 대신하므로 화면에는 보이지 않는다 */
  label: string;
  /** 입력값 옆에 나란히 두는 선택지 */
  trailing: ReactNode;
  /** 오류 문구 */
  error?: string;
  /** Enter 가 없는 숫자 키패드를 '완료'로 닫았을 때 */
  onKeypadDone?: () => void;
};

/** 상자 없이 큰 글자로 바로 입력하는 칸. 오류 문구는 아래에 띄워 질문이 움직이지 않는다 */
export function InlineField({ label, trailing, error, onKeypadDone, ...props }: InlineFieldProps) {
  const errorId = useId();
  const handleBlur = useKeypadDone(onKeypadDone);
  return (
    <div className="relative flex min-h-10 items-center gap-1.5">
      <input
        aria-label={label}
        aria-invalid={!!error}
        aria-describedby={error ? errorId : undefined}
        className="min-w-0 flex-1 bg-transparent text-[1.375rem] leading-7.5 font-semibold tracking-[-0.02em] text-label-strong caret-label-strong outline-none placeholder:text-label-assistive disabled:cursor-not-allowed"
        onBlur={handleBlur}
        {...props}
      />
      {/* 선택지를 눌러도 입력칸 포커스를 지켜, 키보드가 닫히지 않고 바로 Enter 를 누를 수 있게 한다. */}
      <div className="contents" onMouseDown={(event) => event.preventDefault()}>
        {trailing}
      </div>
      {error && (
        <div className="absolute inset-x-0 top-full mt-2">
          <FieldHelper id={errorId} invalid helper={error} />
        </div>
      )}
    </div>
  );
}
