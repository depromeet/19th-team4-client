import type {
  AgreementId,
  CalendarType,
  ConcernCategory,
  Gender,
  OnboardingForm,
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
  { value: 'FEMALE', label: '여성' },
  { value: 'MALE', label: '남성' },
];

export const CALENDAR_OPTIONS: readonly { value: CalendarType; label: string }[] = [
  { value: 'SOLAR', label: '양력' },
  { value: 'LUNAR', label: '음력' },
];

export const CONCERN_OPTIONS: readonly { value: ConcernCategory; label: string }[] = [
  { value: 'LOVE', label: '연애·인연' },
  { value: 'WEALTH', label: '재물' },
  { value: 'CAREER', label: '직장·취업' },
  { value: 'HEALTH', label: '건강' },
  { value: 'RELATIONSHIP', label: '관계' },
  { value: 'STUDY', label: '학업·시험' },
];

type SituationQuestion = {
  title: string;
  options: readonly { value: string; label: string }[];
};

/** 상황을 한 번 더 묻는 고민 분야. 여기에 없는 분야는 바로 고민 입력으로 간다 */
export const SITUATION_QUESTIONS: Partial<Record<ConcernCategory, SituationQuestion>> = {
  LOVE: {
    title: '연애 상황을 알려주세요',
    options: [
      { value: 'SEEKING', label: '새로운 인연을 만나고 싶어요' },
      { value: 'CRUSH', label: '마음 가는 사람과 잘 되고 싶어요' },
      { value: 'DATING', label: '지금 연인과 오래 가고 싶어요' },
      { value: 'BREAKUP', label: '헤어진 사람이 마음에 남아요' },
      { value: 'MARRIAGE', label: '결혼을 생각하고 있어요' },
    ],
  },
  CAREER: {
    title: '직장·취업 상황을 알려주세요',
    options: [
      { value: 'STUDENT', label: '학생이에요' },
      { value: 'JOB_SEEKING', label: '구직 중이에요' },
      { value: 'EMPLOYED', label: '회사에 다니고 있어요' },
      { value: 'CHANGING_JOB', label: '이직하고 싶어요' },
      { value: 'SELF_EMPLOYED', label: '내 일을 하고 있어요 (사업·프리랜서)' },
    ],
  },
};

/** 정보 입력 단계 순서 (URL 의 ?step= 값) */
export const ONBOARDING_STEPS = [
  'category',
  'situation',
  'detail',
  'name',
  'birth-date',
  'birth-time',
] as const;

export type OnboardingStep = (typeof ONBOARDING_STEPS)[number];

/** 마지막 단계 위에 차례로 올라오는 시트 (URL 의 ?sheet= 값) */
export const ONBOARDING_SHEETS = ['terms', 'account'] as const;

export type OnboardingSheet = (typeof ONBOARDING_SHEETS)[number];

export const NAME_MAX_LENGTH = 8;
export const DETAIL_MAX_LENGTH = 50;

/** 입력칸 오류 문구 (Figma 에러 · 상태 케이스) */
export const FIELD_MESSAGES = {
  nameInvalid: '한글·영문만 입력할 수 있어요',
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
  agreed: false,
  concernCategory: null,
  situation: null,
  detail: '',
  name: '',
  gender: null,
  birthDate: '',
  calendarType: 'SOLAR',
  birthTime: '',
};
