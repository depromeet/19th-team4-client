import {
  SajuAnalysisRequestCalendarType,
  SajuAnalysisRequestConcernCategory,
  SajuAnalysisRequestGender,
} from '@moun/api/server';
import { z } from 'zod';

import {
  AGREEMENT_ITEMS,
  NAME_MAX_LENGTH,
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

const stepSchemas = {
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
  concern: z.object({ concernCategory: z.enum(SajuAnalysisRequestConcernCategory) }),
};

export function isStepComplete(step: OnboardingStep, form: OnboardingForm): boolean {
  return stepSchemas[step].safeParse(form).success;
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
