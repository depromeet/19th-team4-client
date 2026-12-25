import { Radio } from '@base-ui/react/radio';
import { RadioGroup } from '@base-ui/react/radio-group';

import { CONCERN_OPTIONS } from '@/features/onboarding/constants';
import type { ConcernCategory } from '@/features/onboarding/types';
import { SelectMark } from '@/shared/components/ui/select-mark';

type ConcernFieldProps = {
  value: ConcernCategory | null;
  onChange: (value: ConcernCategory) => void;
  /** 손가락·마우스로 골랐을 때. (방향키로 훑는 동안에는 부르지 않는다) */
  onPick: () => void;
};

export function ConcernField({ value, onChange, onPick }: ConcernFieldProps) {
  return (
    <RadioGroup<ConcernCategory | null>
      aria-label="고민 분야"
      value={value}
      onValueChange={(next) => {
        if (next !== null) onChange(next);
      }}
      className="flex flex-col"
    >
      {CONCERN_OPTIONS.map(({ value: category, title, description }) => (
        <Radio.Root
          key={category}
          value={category}
          nativeButton
          render={<button type="button" />}
          onClick={(event) => {
            // 키보드로 일으킨 click 은 detail 이 0 이다
            if (event.detail > 0) onPick();
          }}
          className="group/row flex w-full cursor-pointer items-center gap-3 rounded-12 py-[0.8125rem] text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-line-focus"
        >
          <SelectMark type="radio" />
          <span className="flex min-w-0 flex-1 flex-wrap items-baseline gap-x-2">
            <span className="text-title-md font-medium tracking-[-0.02em] text-label-normal group-data-checked/row:font-semibold group-data-checked/row:text-label-strong">
              {title}
            </span>
            <span className="text-body-md text-label-alternative">{description}</span>
          </span>
        </Radio.Root>
      ))}
    </RadioGroup>
  );
}
