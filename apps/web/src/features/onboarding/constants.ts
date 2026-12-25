import type {
  AgreementId,
  CalendarType,
  Gender,
  OnboardingForm,
  Situation,
} from '@/features/onboarding/types';

type AgreementItem = {
  id: AgreementId;
  label: string;
  required: boolean;
  /** 전문을 보여주는 화면. 있으면 행 끝에 상세 보기(>)가 붙는다 */
  href?: '/terms/privacy' | '/terms/service';
};

export const AGREEMENT_ITEMS: readonly AgreementItem[] = [
  {
    id: 'privacy',
    label: '(필수) 개인정보 수집·이용에 동의합니다.',
    required: true,
    href: '/terms/privacy',
  },
  {
    id: 'service',
    label: '(필수) 이용약관에 동의합니다.',
    required: true,
    href: '/terms/service',
  },
  { id: 'age', label: '(필수) 만 14세 이상입니다.', required: true },
  {
    id: 'marketing',
    label: '(선택) 마케팅 정보 수신에 동의합니다.',
    required: false,
  },
];

export const GENDER_OPTIONS: readonly { value: Gender; label: string }[] = [
  { value: 'FEMALE', label: '여자' },
  { value: 'MALE', label: '남자' },
];

export const CALENDAR_OPTIONS: readonly { value: CalendarType; label: string }[] = [
  { value: 'SOLAR', label: '양력' },
  { value: 'LUNAR', label: '음력' },
];

export const SITUATION_OPTIONS: readonly { value: Situation; label: string }[] = [
  { value: 'STUDENT', label: '학생이에요' },
  { value: 'JOB_SEEKING', label: '구직 중이에요' },
  { value: 'EMPLOYED', label: '회사에 다니고 있어요' },
  { value: 'CHANGING_JOB', label: '이직하고 싶어요' },
  { value: 'SELF_EMPLOYED', label: '내 일을 하고 있어요 (사업·프리랜서)' },
];

/**
 * 온보딩 순서 (URL 의 ?step= 값).
 * terms(약관)와 account(계정)는 따로 화면이 없고 birth-time 위에 시트로 뜬다.
 */
export const ONBOARDING_STEPS = [
  'situation',
  'concern',
  'name',
  'birth-date',
  'birth-time',
  'terms',
  'account',
] as const;

export type OnboardingStep = (typeof ONBOARDING_STEPS)[number];
export type SheetStep = 'terms' | 'account';
export type QuestionStep = Exclude<OnboardingStep, SheetStep>;

export const CONCERN_MAX_LENGTH = 50;
export const NAME_MAX_LENGTH = 10;

/** 입력칸 안내·오류 문구 (Figma 에러 · 상태 케이스) */
export const FIELD_MESSAGES = {
  concernTooLong: `${CONCERN_MAX_LENGTH}자까지 쓸 수 있어요`,
  nameInvalid: '한글·영문만 입력할 수 있어요',
  genderRequired: '성별을 골라주세요',
  birthDateNonexistent: '존재하지 않는 날짜예요',
  birthDateFuture: '오늘 이후 날짜는 입력할 수 없어요',
  birthDateOutOfRange: '1900년 1월 1일 이후로 입력해주세요',
  birthTimeOutOfRange: '00:00부터 23:59 사이로 입력해주세요',
} as const;

/** Toast 문구 */
export const TOAST_MESSAGES = {
  offline: '인터넷 연결을 확인해주세요',
  agreementSaveFailed: '동의 내용을 저장하지 못했어요. 다시 시도해주세요',
} as const;

export const INITIAL_ONBOARDING_FORM: OnboardingForm = {
  agreements: { privacy: false, service: false, age: false, marketing: false },
  situation: null,
  concernDetail: '',
  name: '',
  gender: null,
  birthDate: '',
  calendarType: 'SOLAR',
  birthTime: '',
};
