import { useId, useState } from 'react';

import { Button } from '@/shared/components/ui/button';
import { FieldHelper } from '@/shared/components/ui/field';
import { textLength } from '@/shared/utils/text';

import { MEMO_MAX_LENGTH } from '../utils/mission';

type RecordFormProps = {
  onSubmit: (memo: string | null) => void;
  pending: boolean;
  error: string | null;
};

/** 15 실천 기록 (Figma `Text Area` + `Bottom CTA` Sub button). 50자를 넘기면 Error 로 알리고 기록할 수 없다. */
export function RecordForm({ onSubmit, pending, error }: RecordFormProps) {
  const titleId = useId();
  const helperId = useId();
  const [text, setText] = useState('');
  const [submitted, setSubmitted] = useState<'memo' | 'none' | null>(null);
  const memo = text.trim();
  const length = textLength(text);
  const tooLong = length > MEMO_MAX_LENGTH;
  const canSubmit = !!memo && !tooLong && !pending;

  return (
    <form
      className="flex flex-1 flex-col"
      onSubmit={(event) => {
        event.preventDefault();
        if (!canSubmit) return;
        setSubmitted('memo');
        onSubmit(memo);
      }}
    >
      <h1 id={titleId} className="pt-6 text-headline">
        오늘의 실천을 남겨볼까요?
      </h1>
      <div className="mt-6 flex flex-col gap-2">
        <textarea
          aria-labelledby={titleId}
          value={text}
          onChange={(event) => setText(event.target.value)}
          placeholder="초록 펜 올려두고 미뤄둔 지원서 하나 냄"
          aria-invalid={tooLong || undefined}
          aria-describedby={helperId}
          className="h-40 resize-none rounded-16 bg-surface-field p-4 text-body-lg text-label-strong caret-accent-cyan outline-none placeholder:text-label-assistive focus:ring-[1.5px] focus:ring-line-focus focus:ring-inset aria-invalid:ring-[1.5px] aria-invalid:ring-status-negative aria-invalid:ring-inset"
        />
        <FieldHelper
          id={helperId}
          invalid={tooLong || !!error}
          helper={tooLong ? `기록은 ${MEMO_MAX_LENGTH}자까지 쓸 수 있어요` : error}
          counter={`${length}/${MEMO_MAX_LENGTH}`}
        />
      </div>
      <div className="mt-auto flex flex-col gap-2 pt-8 pb-2">
        <Button type="submit" disabled={!canSubmit} loading={pending && submitted === 'memo'}>
          기록하고 행운돌 받기
        </Button>
        <Button
          variant="sub"
          disabled={pending}
          onClick={() => {
            setSubmitted('none');
            onSubmit(null);
          }}
        >
          기록 안하기
        </Button>
      </div>
    </form>
  );
}
