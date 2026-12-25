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
  { value: 'FEMALE', label: '여자' },
  { value: 'MALE', label: '남자' },
];

export const CALENDAR_OPTIONS: readonly { value: CalendarType; label: string }[] = [
  { value: 'SOLAR', label: '양력' },
  { value: 'LUNAR', label: '음력' },
];

type ConcernOption = {
  value: ConcernCategory;
  title: string;
  description: string;
};

export const CONCERN_OPTIONS: readonly ConcernOption[] = [
  { value: 'LOVE', title: '연애·인연', description: '그 사람과 이어질까' },
  { value: 'CAREER', title: '직장·취업', description: '지금 이 길이 맞을까' },
  { value: 'WEALTH', title: '재물', description: '언제쯤 모일까' },
  { value: 'STUDY', title: '학업·시험', description: '결과가 나올까' },
  { value: 'HEALTH', title: '건강', description: '요즘 지친 이유' },
  { value: 'RELATIONSHIP', title: '관계', description: '가족, 친구와의 사이' },
];

/** 정보 입력 단계 순서 (URL 의 ?step= 값). 순서대로 배경 단계 1~4 와 짝을 이룬다 */
export const ONBOARDING_STEPS = ['concern', 'name', 'birth-date', 'birth-time'] as const;

export type OnboardingStep = (typeof ONBOARDING_STEPS)[number];

export const NAME_MAX_LENGTH = 10;

/** 입력칸 안내·오류 문구 (Figma 에러 · 상태 케이스) */
export const FIELD_MESSAGES = {
  nameHelper: '한글·영문 최대 10자',
  nameInvalid: '한글·영문만 입력할 수 있어요',
  birthDateNonexistent: '존재하지 않는 날짜예요',
  birthDateFuture: '오늘 이후 날짜는 입력할 수 없어요',
  birthDateOutOfRange: '1900년 1월 1일 이후로 입력해주세요',
  birthTimeUnknown: '시간 없이 분석해요. 일부 풀이가 덜 정확할 수 있어요',
  birthTimeOutOfRange: '00:00부터 23:59 사이로 입력해주세요',
} as const;

/** Toast 문구 */
export const TOAST_MESSAGES = {
  offline: '인터넷 연결을 확인해주세요',
  agreementSaveFailed: '동의 내용을 저장하지 못했어요. 다시 시도해주세요',
  analysisRequestFailed: '잠시 후 다시 시도해주세요',
} as const;

export const INITIAL_ONBOARDING_FORM: OnboardingForm = {
  agreements: { privacy: false, service: false, age: false, marketing: false },
  name: '',
  gender: null,
  birthDate: '',
  calendarType: 'SOLAR',
  birthTime: '',
  concernCategory: null,
};
