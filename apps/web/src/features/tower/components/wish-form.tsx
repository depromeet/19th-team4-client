import { type ReactNode, useId, useRef } from 'react';

import { FieldHelper } from '@/shared/components/ui/field';
import { TextField } from '@/shared/components/ui/text-field';
import { cn } from '@/shared/utils/cn';
import { isSubmitEnter } from '@/shared/utils/keyboard';
import { textLength } from '@/shared/utils/text';
import { WISH_MAX_LENGTH } from '@/shared/utils/wish';

type WishFormProps = {
  label: string;
  suggestions: readonly string[];
  /** 추천이 없을 때 그 자리에 보여 줄 것 (불러오는 중, 실패) */
  notice?: ReactNode;
  /** 추천 위에 띄우는 토스트 */
  toast?: ReactNode;
  value: string;
  onChange: (value: string) => void;
  /** Enter 를 눌렀을 때 */
  onSubmit: () => void;
};

/** 12 추천 소원과 직접 입력. 추천은 입력칸만 채우고, 18자를 넘겨도 입력은 막지 않는다. */
export function WishForm({
  label,
  suggestions,
  notice,
  toast,
  value,
  onChange,
  onSubmit,
}: WishFormProps) {
  const labelId = useId();
  const helperId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const length = textLength(value);
  const tooLong = length > WISH_MAX_LENGTH;

  return (
    <div className="relative -mx-2 flex flex-col">
      {toast && <div className="absolute inset-x-0 bottom-full mb-4">{toast}</div>}
      <p id={labelId} className="px-1 text-body-sm text-label-alternative">
        {label}
      </p>
      {notice ? (
        <div className="mt-4 flex h-11.5 items-center gap-3 overflow-hidden">{notice}</div>
      ) : (
        suggestions.length > 0 && (
          <ul
            aria-labelledby={labelId}
            className="-mx-4 mt-3 flex [scrollbar-width:none] gap-3 overflow-x-auto px-4 py-1 [&::-webkit-scrollbar]:hidden"
          >
            {suggestions.map((content) => {
              const selected = content === value;
              return (
                <li key={content} className="shrink-0">
                  <button
                    type="button"
                    aria-pressed={selected}
                    onClick={() => {
                      onChange(content);
                      // 바로 Enter 를 누를 수 있게 키보드를 연다.
                      inputRef.current?.focus();
                    }}
                    className={cn(
                      'cursor-pointer rounded-full px-5 py-[0.8125rem] text-body-md-strong whitespace-nowrap focus-visible:outline-2 focus-visible:outline-line-focus motion-safe:transition-colors',
                      selected
                        ? 'bg-button-normal text-label-inverse'
                        : 'bg-background-card text-label-normal',
                    )}
                  >
                    {content}
                  </button>
                </li>
              );
            })}
          </ul>
        )
      )}
      <TextField
        ref={inputRef}
        aria-label="소원"
        aria-invalid={tooLong || undefined}
        aria-describedby={helperId}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        onClear={() => onChange('')}
        onKeyDown={(event) => {
          if (!isSubmitEnter(event)) return;
          event.preventDefault();
          onSubmit();
        }}
        highlightFilled
        placeholder="직접 입력하기"
        autoComplete="off"
        enterKeyHint="done"
        className={cn(
          'bg-background-card pl-5',
          notice || suggestions.length === 0 ? 'mt-6' : 'mt-5',
        )}
        inputClassName="text-body-lg"
      />
      <div className="mt-2">
        <FieldHelper
          id={helperId}
          invalid={tooLong}
          helper={tooLong ? `소원은 ${WISH_MAX_LENGTH}자까지 쓸 수 있어요` : undefined}
          counter={`${length}/${WISH_MAX_LENGTH}`}
        />
      </div>
    </div>
  );
}
