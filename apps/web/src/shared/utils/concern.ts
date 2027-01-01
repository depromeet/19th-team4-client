import { SajuAnalysisRequestConcernCategory } from '@moun/api/server';

/** 분야별 운 이름 (분석 로딩 마지막 단계, 결과 Ch4 장 이름) */
export const CONCERN_LABEL: Record<SajuAnalysisRequestConcernCategory, string> = {
  LOVE: '연애운',
  CAREER: '취업운',
  WEALTH: '재물운',
  STUDY: '시험운',
  HEALTH: '건강운',
  RELATIONSHIP: '관계운',
};

/** 내 사주 분석 응답에는 분야가 없어, 분야로 시작하는 타일 문구(예: 취업운이 열리는 때)에서 찾는다. */
export function concernCategoryFromTiming(timingLabel?: string) {
  return Object.values(SajuAnalysisRequestConcernCategory).find((category) =>
    timingLabel?.startsWith(CONCERN_LABEL[category]),
  );
}
