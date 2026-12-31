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
  /** 약관 동의를 마쳤는지 */
  agreed: boolean;
  concernCategory: ConcernCategory | null;
  /** 고민 분야 안의 상황 (연애·인연, 직장·취업만 묻는다) */
  situation: string | null;
  /** 직접 쓴 고민. 건너뛰면 비어 있다 */
  detail: string;
  name: string;
  gender: Gender | null;
  birthDate: string;
  calendarType: CalendarType;
  /** 모르면 null */
  birthTime: string | null;
};
