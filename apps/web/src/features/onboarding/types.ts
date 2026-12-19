import type {
  SajuAnalysisRequestCalendarType,
  SajuAnalysisRequestConcernCategory,
  SajuAnalysisRequestGender,
} from '@moun/api/server';

export type AgreementId = 'privacy' | 'service' | 'age' | 'marketing';
export type Gender = SajuAnalysisRequestGender;
export type CalendarType = SajuAnalysisRequestCalendarType;
export type ConcernCategory = SajuAnalysisRequestConcernCategory;

export type OnboardingForm = {
  agreements: Record<AgreementId, boolean>;
  name: string;
  gender: Gender | null;
  birthDate: string;
  calendarType: CalendarType;
  leapMonth?: boolean;
  birthTime: string | null;
  concernCategory: ConcernCategory | null;
};
