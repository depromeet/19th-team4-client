import { Radio } from '@base-ui/react/radio';
import { RadioGroup } from '@base-ui/react/radio-group';

import { CONCERN_OPTIONS } from '@/features/onboarding/constants';
import type { ConcernCategory } from '@/features/onboarding/types';
import { OptionCard } from '@/shared/components/ui/option-card';

type ConcernFieldProps = {
  value: ConcernCategory | null;
  onChange: (value: ConcernCategory) => void;
};

export function ConcernField({ value, onChange }: ConcernFieldProps) {
  return (
    <RadioGroup<ConcernCategory | null>
      aria-label="고민 분야"
      value={value}
      onValueChange={(next) => {
        if (next !== null) onChange(next);
      }}
      className="grid grid-cols-2 gap-2.5"
    >
      {CONCERN_OPTIONS.map(({ value: category, title, description }) => (
        <Radio.Root
          key={category}
          value={category}
          nativeButton
          render={
            <OptionCard title={title} description={description} selected={value === category} />
          }
        />
      ))}
    </RadioGroup>
  );
}
