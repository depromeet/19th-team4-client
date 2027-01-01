import type { ComponentProps } from 'react';

import { FIELD_MESSAGES } from '@/features/onboarding/constants';
import { getBirthDateStatus, type BirthDateStatus } from '@/features/onboarding/utils/birth-date';
import { DateField } from '@/shared/components/ui/date-field';

const ERROR_MESSAGES: Partial<Record<BirthDateStatus, string>> = {
  nonexistent: FIELD_MESSAGES.birthDateNonexistent,
  future: FIELD_MESSAGES.birthDateFuture,
  'out-of-range': FIELD_MESSAGES.birthDateOutOfRange,
};

export function BirthDateField(props: ComponentProps<typeof DateField>) {
  const status = getBirthDateStatus(props.value, props.calendarType);
  return <DateField {...props} error={ERROR_MESSAGES[status]} />;
}
