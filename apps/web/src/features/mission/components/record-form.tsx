import type { CompleteMissionRequest } from '@moun/api/server';
import { type ReactNode, useId, useState } from 'react';

import { BottomActions } from '@/shared/components/layout/bottom-actions';
import { Button } from '@/shared/components/ui/button';
import { FieldHelper } from '@/shared/components/ui/field';
import { TextArea } from '@/shared/components/ui/text-area';
import { textLength } from '@/shared/utils/text';

import { RECORD_MAX_LENGTH } from '../utils/mission';

type RecordFormProps = {
  onSubmit: (data: CompleteMissionRequest) => void;
  pending: boolean;
  savingRecord: boolean;
  /** CTA 위에 띄울 Toast */
  toast: ReactNode;
};

/** 15 실천 기록 (Figma `Text Area` + `Bottom CTA` Sub button). 50자를 넘기면 Error 로 알리고 기록할 수 없다. */
export function RecordForm({ onSubmit, pending, savingRecord, toast }: RecordFormProps) {
  const titleId = useId();
  const helperId = useId();
  const [text, setText] = useState('');
  const record = text.trim();
  const length = textLength(text);
  const tooLong = length > RECORD_MAX_LENGTH;
  const canSubmit = !!record && !tooLong && !pending;

  return (
    <form
      className="flex flex-1 flex-col"
      onSubmit={(event) => {
        event.preventDefault();
        if (!canSubmit) return;
        onSubmit({ record });
      }}
    >
      <h1 id={titleId} className="pt-6 text-headline">
        오늘의 실천을 남겨볼까요?
      </h1>
      <div className="mt-6 flex flex-col gap-2">
        <TextArea
          aria-labelledby={titleId}
          value={text}
          onChange={(event) => setText(event.target.value)}
          placeholder="초록 펜 올려두고 미뤄둔 지원서 하나 냄"
          aria-invalid={tooLong || undefined}
          aria-describedby={helperId}
        />
        <FieldHelper
          id={helperId}
          invalid={tooLong}
          helper={tooLong && `${RECORD_MAX_LENGTH}자까지 쓸 수 있어요`}
          counter={`${length}/${RECORD_MAX_LENGTH}`}
        />
      </div>
      <BottomActions overlay={toast}>
        <Button type="submit" disabled={!canSubmit} loading={savingRecord}>
          기록하고 행운돌 받기
        </Button>
        <Button variant="sub" disabled={pending} onClick={() => onSubmit({})}>
          기록 안하기
        </Button>
      </BottomActions>
    </form>
  );
}
