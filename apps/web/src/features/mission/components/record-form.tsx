import type { CompleteMissionRequest } from '@moun/api/server';
import Link from 'next/link';
import { type ReactNode, useId, useState } from 'react';

import { BottomActions } from '@/shared/components/layout/bottom-actions';
import { Button } from '@/shared/components/ui/button';
import { FieldHelper } from '@/shared/components/ui/field';
import { TextArea } from '@/shared/components/ui/text-area';
import { textLength } from '@/shared/utils/text';

import { RECORD_MAX_LENGTH } from '../utils/mission';

type RecordFormProps = {
  onSubmit: (data: CompleteMissionRequest) => void;
  expired: boolean;
  pending: boolean;
  savingRecord: boolean;
  toast: ReactNode;
};

/** 15 실천 기록 */
export function RecordForm({ onSubmit, expired, pending, savingRecord, toast }: RecordFormProps) {
  const titleId = useId();
  const helperId = useId();
  const [text, setText] = useState('');
  const record = text.trim();
  const length = textLength(text);
  const tooLong = length > RECORD_MAX_LENGTH;
  const readOnly = pending || expired;
  const canSubmit = !!record && !tooLong && !readOnly;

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
          readOnly={readOnly}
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
      {expired ? (
        <BottomActions>
          <p role="alert" className="mb-3 text-body-md text-label-alternative">
            오늘의 개운법이 바뀌었어요.{' '}
            {text && '작성한 기록은 저장되지 않았어요. 필요한 내용은 복사해 주세요.'}
          </p>
          <Link
            href="/home"
            replace
            className="flex h-14 items-center justify-center rounded-16 bg-button-normal text-title-sm text-label-inverse"
          >
            홈으로 돌아가기
          </Link>
        </BottomActions>
      ) : (
        <BottomActions overlay={toast}>
          <Button type="submit" disabled={!canSubmit} loading={savingRecord}>
            기록하고 행운돌 받기
          </Button>
          <Button variant="sub" disabled={pending} onClick={() => onSubmit({})}>
            기록 안하기
          </Button>
        </BottomActions>
      )}
    </form>
  );
}
