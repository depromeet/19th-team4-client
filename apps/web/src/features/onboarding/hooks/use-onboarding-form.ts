import { INITIAL_ONBOARDING_FORM } from '@/features/onboarding/constants';
import type { OnboardingForm } from '@/features/onboarding/types';
import { readFlowDraft, updateFlowDraft, useFlowDraft } from '@/shared/stores/flow-draft';

/** 타이머처럼 렌더 밖에서 최신 입력값을 읽을 때 쓴다. */
export function readOnboardingForm(): OnboardingForm {
  return readFlowDraft().onboarding ?? INITIAL_ONBOARDING_FORM;
}

function updateForm(patch: Partial<OnboardingForm>) {
  updateFlowDraft({
    onboarding: { ...readOnboardingForm(), ...patch },
  });
}

/**
 * 정보 입력(/onboarding)과 약관 전문(/terms/*) 화면이 함께 쓰는 입력값.
 * 탭의 초안 저장소에 두어 화면을 옮기거나 새로고침해도 이어서 입력할 수 있다.
 */
export function useOnboardingForm() {
  const form = useFlowDraft((draft) => draft.onboarding) ?? INITIAL_ONBOARDING_FORM;
  return { form, updateForm };
}
