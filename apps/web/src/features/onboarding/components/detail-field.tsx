import { DETAIL_MAX_LENGTH } from '@/features/onboarding/constants';
import { TextArea } from '@/shared/components/ui/text-area';
import { isSubmitEnter } from '@/shared/utils/keyboard';

type DetailFieldProps = {
  value: string;
  onChange: (value: string) => void;
};

/** 고민을 직접 쓰는 칸. Enter 는 다음으로 넘어가고, 줄바꿈은 Shift+Enter 로 한다 */
export function DetailField({ value, onChange }: DetailFieldProps) {
  return (
    <div className="relative">
      <TextArea
        aria-label="고민"
        placeholder="예) 서류는 계속 붙는데 면접에서 자꾸 떨어져요. 뭐가 문제일까요?"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        onKeyDown={(event) => {
          if (!isSubmitEnter(event)) return;
          event.preventDefault();
          event.currentTarget.form?.requestSubmit();
        }}
        maxLength={DETAIL_MAX_LENGTH}
        enterKeyHint="next"
        className="bg-line-outline pb-9 text-title-sm leading-6 font-medium tracking-[-0.02em] backdrop-blur-md not-dark:bg-static-white/60"
      />
      {value && (
        <span
          aria-live="polite"
          className="pointer-events-none absolute right-4 bottom-3 text-caption text-label-assistive"
        >
          {value.length}/{DETAIL_MAX_LENGTH}자
        </span>
      )}
    </div>
  );
}
