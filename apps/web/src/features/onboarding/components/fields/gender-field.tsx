import { ChoiceButtonGroup } from '@/features/onboarding/components/ui/choice-button-group';
import { FieldLabel } from '@/features/onboarding/components/ui/field-label';
import { GENDER_OPTIONS } from '@/features/onboarding/constants';
import type { Gender } from '@/features/onboarding/types';

type GenderFieldProps = {
  value: Gender | null;
  onChange: (value: Gender) => void;
};

export function GenderField({ value, onChange }: GenderFieldProps) {
  return (
    <div className="flex w-full flex-col gap-2">
      <FieldLabel id="onboarding-gender-label">성별</FieldLabel>
      <ChoiceButtonGroup
        aria-labelledby="onboarding-gender-label"
        options={GENDER_OPTIONS}
        value={value}
        onChange={onChange}
      />
    </div>
  );
}
