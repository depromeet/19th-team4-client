import type { SajuAnalysisRequestConcernCategory } from '@moun/api/server';

/** URL 에는 소문자로 쓴다. (/saju/analyzing?topic=career) */
export const TOPIC_SLUGS = ['love', 'career', 'money', 'study', 'health', 'relationship'] as const;
type TopicSlug = (typeof TOPIC_SLUGS)[number];

const CONCERN_CATEGORIES: Record<TopicSlug, SajuAnalysisRequestConcernCategory> = {
  love: 'LOVE',
  career: 'CAREER',
  money: 'WEALTH',
  study: 'STUDY',
  health: 'HEALTH',
  relationship: 'RELATIONSHIP',
};

export function concernCategoryFromSlug(slug: TopicSlug | null) {
  return slug ? CONCERN_CATEGORIES[slug] : null;
}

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
export function concernLabelFromTiming(timingLabel?: string) {
  return Object.values(CONCERN_LABEL).find((label) => timingLabel?.startsWith(label));
}

export function analysisSteps(
  concernCategory: SajuAnalysisRequestConcernCategory | null,
  nextYear: number,
) {
  return [
    '타고난 기운 읽기',
    '지난 1년 돌아보기',
    `${nextYear}년 흐름 그리기`,
    concernCategory ? `${CONCERN_LABEL[concernCategory]} 먼저 살펴보기` : '올해 운 먼저 살펴보기',
  ];
}
