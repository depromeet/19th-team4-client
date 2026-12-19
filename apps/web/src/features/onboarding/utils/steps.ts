import {
  SajuAnalysisRequestGender,
  SajuAnalysisRequestCalendarType,
  SajuAnalysisRequestConcernCategory,
} from '@moun/api/server';
import * as v from 'valibot';

import {
  AGREEMENT_ITEMS,
  NAME_MAX_LENGTH,
  ONBOARDING_STEPS,
  type OnboardingStep,
} from '@/features/onboarding/constants';
import type { OnboardingForm } from '@/features/onboarding/types';
import { getBirthDateStatus } from '@/features/onboarding/utils/birth-date';
import { isValidBirthTime } from '@/features/onboarding/utils/birth-time';
import { isValidName } from '@/features/onboarding/utils/name';

export function hasAgreedRequiredTerms(agreements: OnboardingForm['agreements']): boolean {
  return AGREEMENT_ITEMS.every(({ id, required }) => !required || agreements[id]);
}

const stepSchemas = {
  name: v.object({
    name: v.pipe(v.string(), v.trim(), v.maxLength(NAME_MAX_LENGTH), v.check(isValidName)),
    gender: v.enum(SajuAnalysisRequestGender),
  }),
  'birth-date': v.pipe(
    v.object({
      birthDate: v.string(),
      calendarType: v.enum(SajuAnalysisRequestCalendarType),
      leapMonth: v.optional(v.boolean()),
    }),
    v.check(
      ({ birthDate, calendarType, leapMonth }) =>
        getBirthDateStatus(birthDate, calendarType, { leapMonth }) === 'valid',
    ),
  ),
  'birth-time': v.object({ birthTime: v.nullable(v.pipe(v.string(), v.check(isValidBirthTime))) }),
  concern: v.object({ concernCategory: v.enum(SajuAnalysisRequestConcernCategory) }),
};

export function isStepComplete(step: OnboardingStep, form: OnboardingForm): boolean {
  return v.is(stepSchemas[step], form);
}

export function parseOnboardingStep(value: string | null): OnboardingStep {
  return ONBOARDING_STEPS.find((step) => step === value) ?? ONBOARDING_STEPS[0];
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
  return firstIncomplete ?? requested;
}
