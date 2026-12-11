'use client';

import { createContext, use, useCallback, useMemo, useState, type ReactNode } from 'react';

import { INITIAL_ONBOARDING_FORM } from '@/features/onboarding/constants';
import type { OnboardingForm } from '@/features/onboarding/types';

type OnboardingFormContextValue = {
  form: OnboardingForm;
  updateForm: (patch: Partial<OnboardingForm>) => void;
};

const OnboardingFormContext = createContext<OnboardingFormContextValue | null>(null);

/**
 * 약관 동의(/terms) ~ 정보 입력(/onboarding) 화면이 함께 쓰는 입력값.
 * 레이아웃에 두어 단계(?step=) 이동이나 화면 전환에도 값이 유지되게 한다.
 */
export function OnboardingFormProvider({ children }: { children: ReactNode }) {
  const [form, setForm] = useState<OnboardingForm>(INITIAL_ONBOARDING_FORM);

  const updateForm = useCallback((patch: Partial<OnboardingForm>) => {
    setForm((prev) => ({ ...prev, ...patch }));
  }, []);

  const value = useMemo(() => ({ form, updateForm }), [form, updateForm]);

  return <OnboardingFormContext value={value}>{children}</OnboardingFormContext>;
}

export function useOnboardingForm() {
  const context = use(OnboardingFormContext);
  if (!context) {
    throw new Error('useOnboardingForm 은 OnboardingFormProvider 안에서만 사용할 수 있습니다.');
  }
  return context;
}
