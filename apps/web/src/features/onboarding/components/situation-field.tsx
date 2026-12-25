import { Radio } from '@base-ui/react/radio';
import { RadioGroup } from '@base-ui/react/radio-group';

import { SITUATION_OPTIONS } from '@/features/onboarding/constants';
import type { Situation } from '@/features/onboarding/types';
import { SelectMark } from '@/shared/components/ui/select-mark';

type SituationFieldProps = {
  value: Situation | null;
  onChange: (value: Situation) => void;
  /** 손가락·마우스로 골랐을 때. (방향키로 훑는 동안에는 부르지 않는다) */
  onPick: () => void;
};

export function SituationField({ value, onChange, onPick }: SituationFieldProps) {
  return (
    <RadioGroup<Situation | null>
      aria-label="직장·취업 상황"
      value={value}
      onValueChange={(next) => {
        if (next !== null) onChange(next);
      }}
      className="flex flex-col"
    >
      {SITUATION_OPTIONS.map(({ value: situation, label }) => (
        <Radio.Root
          key={situation}
          value={situation}
          nativeButton
          render={<button type="button" />}
          onClick={(event) => {
            // 키보드로 일으킨 click 은 detail 이 0 이다
            if (event.detail > 0) onPick();
          }}
          className="group/row flex w-full cursor-pointer items-center gap-3 rounded-12 py-[0.8125rem] text-left text-title-md font-medium tracking-[-0.02em] text-label-normal focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-line-focus data-checked:font-semibold data-checked:text-label-strong"
        >
          <SelectMark />
          {label}
        </Radio.Root>
      ))}
    </RadioGroup>
  );
}
