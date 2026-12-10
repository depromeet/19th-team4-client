import type { OnboardingForm } from '@/features/onboarding/types';

/**
 * 온보딩 API 연결 지점.
 * 아직 서버 API 가 없어 바로 성공으로 끝난다. 실패하면 Promise 를 reject 하면 화면에서 Toast 로 알린다.
 */

// TODO: 약관 동의 저장 API 연동
export async function saveAgreements(_agreements: OnboardingForm['agreements']): Promise<void> {}

// TODO: 사주 분석 요청 API 연동 (이름은 앞뒤 공백 제거, 시간 모름이면 time=null)
export async function requestSajuAnalysis(_form: OnboardingForm): Promise<void> {}

export function isOffline(): boolean {
  return typeof navigator !== 'undefined' && !navigator.onLine;
}
