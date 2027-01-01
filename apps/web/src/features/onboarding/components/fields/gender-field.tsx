import { GENDER_OPTIONS } from '@/features/onboarding/constants';
import type { Gender } from '@/features/onboarding/types';
import { Field } from '@/shared/components/ui/field';
import { SegmentedControl } from '@/shared/components/ui/segmented-control';

type GenderFieldProps = {
  value: Gender | null;
  onChange: (value: Gender) => void;
};

export function GenderField({ value, onChange }: GenderFieldProps) {
  return (
    <Field label="성별" labelId="onboarding-gender-label">
      <SegmentedControl
        aria-labelledby="onboarding-gender-label"
        options={GENDER_OPTIONS}
        value={value}
        onChange={onChange}
      />
    </Field>
  );
}
