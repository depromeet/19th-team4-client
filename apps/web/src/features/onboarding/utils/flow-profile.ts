import type { OnboardingForm } from '@/features/onboarding/types';
import type { FlowDraft } from '@/shared/stores/flow-draft';

export function toFlowProfile(form: OnboardingForm): FlowDraft['profile'] {
  if (!form.gender) return;

  return {
    name: form.name.trim().replace(/ +/g, ' '),
    gender: form.gender,
    birthDate: form.birthDate.replaceAll('.', '-'),
    birthTime: form.birthTime,
    calendarType: form.calendarType,
    ...(form.calendarType === 'LUNAR' && form.leapMonth && { leapMonth: true }),
  };
}
