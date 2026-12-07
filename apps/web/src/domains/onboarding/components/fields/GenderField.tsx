import { ChoiceButtonGroup } from '@/domains/onboarding/components/ui/ChoiceButtonGroup';
import { FieldLabel } from '@/domains/onboarding/components/ui/FieldLabel';
import { GENDER_OPTIONS } from '@/domains/onboarding/constants';
import type { Gender } from '@/domains/onboarding/types';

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
