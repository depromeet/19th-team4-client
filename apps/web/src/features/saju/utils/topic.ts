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

/** 분야별 운 이름 (분석 로딩 마지막 단계, 결과 화면의 장 이름) */
export const CONCERN_LABEL: Record<SajuAnalysisRequestConcernCategory, string> = {
  LOVE: '연애운',
  CAREER: '취업운',
  WEALTH: '재물운',
  STUDY: '시험운',
  HEALTH: '건강운',
  RELATIONSHIP: '관계운',
};

export function analysisSteps(
  concernCategory: SajuAnalysisRequestConcernCategory | null,
  targetYear: string,
) {
  return [
    '타고난 기운 읽기',
    '지난 1년 돌아보기',
    `${targetYear} 흐름 그리기`,
    concernCategory ? `${CONCERN_LABEL[concernCategory]} 먼저 살펴보기` : '올해 운 먼저 살펴보기',
  ];
}
