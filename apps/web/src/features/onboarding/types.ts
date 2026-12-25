import type { SajuAnalysisRequestCalendarType, SajuAnalysisRequestGender } from '@moun/api/server';

import type { FlowDraft } from '@/shared/stores/flow-draft';

export type AgreementId = 'privacy' | 'service' | 'age' | 'marketing';
export type Gender = SajuAnalysisRequestGender;
export type CalendarType = SajuAnalysisRequestCalendarType;
export type OnboardingForm = NonNullable<FlowDraft['onboarding']>;
export type Situation = NonNullable<OnboardingForm['situation']>;
