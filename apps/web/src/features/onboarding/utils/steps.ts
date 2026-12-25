import {
  AGREEMENT_ITEMS,
  CONCERN_MAX_LENGTH,
  ONBOARDING_STEPS,
  type OnboardingStep,
} from '@/features/onboarding/constants';
import type { OnboardingForm } from '@/features/onboarding/types';
import { isValidBirthDate } from '@/features/onboarding/utils/birth-date';
import { isValidBirthTime } from '@/features/onboarding/utils/birth-time';
import { isValidName } from '@/features/onboarding/utils/name';

export function hasAgreedRequiredTerms(agreements: OnboardingForm['agreements']): boolean {
  return AGREEMENT_ITEMS.every(({ id, required }) => !required || agreements[id]);
}

/** 해당 단계를 마치고 다음으로 넘어갈 수 있는지 */
export function isStepComplete(step: OnboardingStep, form: OnboardingForm): boolean {
  switch (step) {
    case 'situation':
      return form.situation !== null;
    case 'concern':
      // 자세한 고민은 비워 둬도 된다.
      return form.concernDetail.length <= CONCERN_MAX_LENGTH;
    case 'name':
      return isValidName(form.name) && form.gender !== null;
    case 'birth-date':
      return isValidBirthDate(form.birthDate, form.calendarType);
    case 'birth-time':
      return form.birthTime === null || isValidBirthTime(form.birthTime);
    case 'terms':
      return hasAgreedRequiredTerms(form.agreements);
    case 'account':
      return false; // 마지막 단계라 다음이 없다.
  }
}

export function parseOnboardingStep(value: string | null): OnboardingStep {
  return ONBOARDING_STEPS.find((step) => step === value) ?? ONBOARDING_STEPS[0];
}

/**
 * 요청한 단계로 바로 들어올 수 있는지 확인하고, 앞 단계가 비어 있으면 처음 비어 있는 단계를 돌려준다.
 * (새로고침·직접 URL 접근으로 입력값 없이 중간 단계에 들어오는 경우 대비)
 */
export function resolveAccessibleStep(
  requested: OnboardingStep,
  form: OnboardingForm,
): OnboardingStep {
  const requestedIndex = ONBOARDING_STEPS.indexOf(requested);
  const firstIncomplete = ONBOARDING_STEPS.slice(0, requestedIndex).find(
    (step) => !isStepComplete(step, form),
  );
  return firstIncomplete ?? requested;
}

export function getStepHref(step: OnboardingStep) {
  return step === ONBOARDING_STEPS[0] ? '/onboarding' : (`/onboarding?step=${step}` as const);
}
