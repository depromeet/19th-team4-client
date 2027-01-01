import { useId, useState } from 'react';

import { BottomActions } from '@/shared/components/layout/bottom-actions';
import { Button } from '@/shared/components/ui/button';
import { FieldHelper } from '@/shared/components/ui/field';
import { TextField } from '@/shared/components/ui/text-field';
import { textLength } from '@/shared/utils/text';
import { WISH_MAX_LENGTH, wishTextSchema } from '@/shared/utils/wish';

type CustomWishFormProps = {
  defaultText: string;
  onSubmit: (text: string) => void;
};

/** 09-1 소원 직접 입력. 20자를 넘겨도 입력은 막지 않고 Error 로 알리며 다음으로 갈 수 없다. */
export function CustomWishForm({ defaultText, onSubmit }: CustomWishFormProps) {
  const helperId = useId();
  const [text, setText] = useState(defaultText);
  const wish = wishTextSchema.safeParse(text);
  const length = textLength(text);
  const tooLong = length > WISH_MAX_LENGTH;

  return (
    <form
      className="flex flex-1 flex-col"
      onSubmit={(event) => {
        event.preventDefault();
        if (wish.success && !tooLong) onSubmit(wish.data);
      }}
    >
      <div className="mt-5 flex flex-col gap-2">
        <TextField
          aria-label="소원"
          aria-invalid={tooLong || undefined}
          aria-describedby={helperId}
          value={text}
          onChange={(event) => setText(event.target.value)}
          onClear={() => setText('')}
          placeholder="올해 안에 취뽀하기"
          autoComplete="off"
          enterKeyHint="done"
        />
        <FieldHelper
          id={helperId}
          invalid={tooLong}
          helper={tooLong ? `소원은 ${WISH_MAX_LENGTH}자까지 쓸 수 있어요` : undefined}
          counter={`${length}/${WISH_MAX_LENGTH}`}
        />
      </div>
      <BottomActions>
        <Button type="submit" disabled={!wish.success || tooLong}>
          다음
        </Button>
      </BottomActions>
    </form>
  );
}
