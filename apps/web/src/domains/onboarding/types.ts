export type AgreementId = 'privacy' | 'service' | 'age' | 'marketing';

export type Gender = 'female' | 'male';

/** 양력 / 음력 */
export type CalendarType = 'solar' | 'lunar';

export type ConcernCategory = 'love' | 'career' | 'wealth' | 'study' | 'health' | 'relationship';

/** 약관 동의부터 고민 분야까지 온보딩에서 모으는 값 */
export type OnboardingForm = {
  agreements: Record<AgreementId, boolean>;
  name: string;
  gender: Gender | null;
  /** YYYY.MM.DD */
  birthDate: string;
  calendarType: CalendarType;
  /** HH:MM (24시간) */
  birthTime: string;
  isBirthTimeUnknown: boolean;
  concern: ConcernCategory | null;
};
