import {
  SajuAnalysisRequestCalendarType,
  SajuAnalysisRequestConcernCategory,
  SajuAnalysisRequestGender,
} from '@moun/api/server';
import { z } from 'zod';

import {
  AGREEMENT_ITEMS,
  NAME_MAX_LENGTH,
  ONBOARDING_SHEETS,
  ONBOARDING_STEPS,
  SITUATION_QUESTIONS,
  type OnboardingSheet,
  type OnboardingStep,
} from '@/features/onboarding/constants';
import type { OnboardingForm } from '@/features/onboarding/types';
import { isValidBirthDate } from '@/features/onboarding/utils/birth-date';
import { isValidBirthTime } from '@/features/onboarding/utils/birth-time';
import { isValidName } from '@/features/onboarding/utils/name';

export function hasAgreedRequiredTerms(agreements: OnboardingForm['agreements']): boolean {
  return AGREEMENT_ITEMS.every(({ id, required }) => !required || agreements[id]);
}

export function getSituationQuestion({ concernCategory }: OnboardingForm) {
  return concernCategory ? SITUATION_QUESTIONS[concernCategory] : undefined;
}

const stepSchemas = {
  category: z.object({ concernCategory: z.enum(SajuAnalysisRequestConcernCategory) }),
  name: z.object({
    name: z.string().trim().max(NAME_MAX_LENGTH).refine(isValidName),
    gender: z.enum(SajuAnalysisRequestGender),
  }),
  'birth-date': z
    .object({
      birthDate: z.string(),
      calendarType: z.enum(SajuAnalysisRequestCalendarType),
    })
    .refine(({ birthDate, calendarType }) => isValidBirthDate(birthDate, calendarType)),
  'birth-time': z.object({ birthTime: z.string().refine(isValidBirthTime).nullable() }),
};

export function isStepComplete(step: OnboardingStep, form: OnboardingForm): boolean {
  // 고민은 건너뛸 수 있다.
  if (step === 'detail') return true;
  if (step === 'situation') {
    const question = getSituationQuestion(form);
    return !question || question.options.some(({ value }) => value === form.situation);
  }
  return stepSchemas[step].safeParse(form).success;
}

export function parseOnboardingStep(value: string | null): OnboardingStep {
  return ONBOARDING_STEPS.find((step) => step === value) ?? ONBOARDING_STEPS[0];
}

/** 다음 단계. 상황을 묻지 않는 고민 분야면 상황 단계를 건너뛴다. 마지막 단계면 undefined */
export function getNextStep(
  step: OnboardingStep,
  form: OnboardingForm,
): OnboardingStep | undefined {
  const next = ONBOARDING_STEPS[ONBOARDING_STEPS.indexOf(step) + 1];
  return next === 'situation' && !getSituationQuestion(form) ? 'detail' : next;
}

// 직접 진입 시 입력이 덜 끝난 첫 단계로 돌아간다.
export function resolveAccessibleStep(
  requested: OnboardingStep,
  form: OnboardingForm,
): OnboardingStep {
  const requestedIndex = ONBOARDING_STEPS.indexOf(requested);
  const firstIncomplete = ONBOARDING_STEPS.slice(0, requestedIndex).find(
    (step) => !isStepComplete(step, form),
  );
  if (firstIncomplete) return firstIncomplete;
  return requested === 'situation' && !getSituationQuestion(form) ? 'detail' : requested;
}

/** 열어야 할 시트. 마지막 단계까지 입력해야 열리고, 약관 동의를 마쳐야 계정 시트로 넘어간다 */
export function resolveSheet(
  requested: string | null,
  step: OnboardingStep,
  form: OnboardingForm,
): OnboardingSheet | null {
  const sheet = ONBOARDING_SHEETS.find((value) => value === requested);
  if (!sheet || step !== 'birth-time' || !isStepComplete(step, form)) return null;
  return sheet === 'account' && !form.agreed ? 'terms' : sheet;
}

export function getStepHref(step: OnboardingStep, sheet?: OnboardingSheet) {
  if (sheet) return `/onboarding?step=${step}&sheet=${sheet}` as const;
  return step === ONBOARDING_STEPS[0] ? '/onboarding' : (`/onboarding?step=${step}` as const);
}
