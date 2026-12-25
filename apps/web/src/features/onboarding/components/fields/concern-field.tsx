import { useId } from 'react';

import { CONCERN_MAX_LENGTH, FIELD_MESSAGES } from '@/features/onboarding/constants';
import { FieldHelper } from '@/shared/components/ui/field';
import { TextArea } from '@/shared/components/ui/text-area';

type ConcernFieldProps = {
  value: string;
  onChange: (value: string) => void;
};

/** 고민을 자세히 적는 칸. 직접 쓰면 50자에서 멈추고, 더 긴 글은 붙여 넣었을 때만 오류로 알린다. */
export function ConcernField({ value, onChange }: ConcernFieldProps) {
  const helperId = useId();
  const tooLong = value.length > CONCERN_MAX_LENGTH;
  return (
    <div className="relative">
      <TextArea
        aria-label="고민"
        aria-invalid={tooLong || undefined}
        aria-describedby={tooLong ? helperId : undefined}
        placeholder="예) 서류는 계속 붙는데 면접에서 자꾸 떨어져요. 뭐가 문제일까요?"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        maxLength={CONCERN_MAX_LENGTH}
        onPaste={(event) => {
          // 붙여 넣은 글이 말없이 잘리지 않도록, 붙여 넣는 동안만 길이 제한을 푼다.
          const textarea = event.currentTarget;
          textarea.removeAttribute('maxlength');
          setTimeout(() => textarea.setAttribute('maxlength', String(CONCERN_MAX_LENGTH)));
        }}
        enterKeyHint="done"
        autoFocus
        className="bg-background-normal/60 text-title-sm font-medium backdrop-blur-[12px]"
      />
      {tooLong && (
        <div className="absolute inset-x-0 top-full mt-2">
          <FieldHelper
            id={helperId}
            invalid
            helper={FIELD_MESSAGES.concernTooLong}
            counter={`${value.length}/${CONCERN_MAX_LENGTH}`}
          />
        </div>
      )}
    </div>
  );
}
