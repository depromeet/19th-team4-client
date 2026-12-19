import type { ComponentProps } from 'react';

import { FIELD_MESSAGES } from '@/features/onboarding/constants';
import {
  getBirthDateStatus,
  hasLeapMonth,
  type BirthDateStatus,
} from '@/features/onboarding/utils/birth-date';
import { Check } from '@/shared/components/ui/check';
import { DateField } from '@/shared/components/ui/date-field';

const ERROR_MESSAGES: Partial<Record<BirthDateStatus, string>> = {
  nonexistent: FIELD_MESSAGES.birthDateNonexistent,
  future: FIELD_MESSAGES.birthDateFuture,
  'out-of-range': FIELD_MESSAGES.birthDateOutOfRange,
};

export function BirthDateField({
  leapMonth,
  onLeapChange,
  ...props
}: ComponentProps<typeof DateField> & {
  leapMonth?: boolean;
  onLeapChange: (value: boolean) => void;
}) {
  const status = getBirthDateStatus(props.value, props.calendarType, { leapMonth });
  return (
    <>
      <DateField {...props} error={ERROR_MESSAGES[status]} />
      {props.calendarType === 'LUNAR' && hasLeapMonth(props.value) && (
        <label className="mt-1 flex min-h-11 items-center gap-1 text-body-md">
          <Check checked={!!leapMonth} onChange={(event) => onLeapChange(event.target.checked)} />
          윤달
        </label>
      )}
    </>
  );
}
