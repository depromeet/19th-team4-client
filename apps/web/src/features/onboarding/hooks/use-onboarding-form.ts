import { INITIAL_ONBOARDING_FORM } from '@/features/onboarding/constants';
import type { OnboardingForm } from '@/features/onboarding/types';
import { readFlowDraft, updateFlowDraft, useFlowDraft } from '@/shared/stores/flow-draft';

function updateForm(patch: Partial<OnboardingForm>) {
  updateFlowDraft({
    onboarding: { ...(readFlowDraft().onboarding ?? INITIAL_ONBOARDING_FORM), ...patch },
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
