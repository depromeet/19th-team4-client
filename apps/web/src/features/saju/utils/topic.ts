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

/** 화면의 고민 분야(Topic) → 사주 분석 요청의 고민 분야. 재물운만 이름이 다르다. */
const TOPIC_CONCERN: Record<Topic, ConcernCategory> = {
  LOVE: 'LOVE',
  CAREER: 'CAREER',
  MONEY: 'WEALTH',
  STUDY: 'STUDY',
  HEALTH: 'HEALTH',
  RELATIONSHIP: 'RELATIONSHIP',
};

export function concernFromTopic(topic: Topic): ConcernCategory {
  return TOPIC_CONCERN[topic];
}

/** 분석 로딩 마지막 단계에서 먼저 살펴볼 운 */
const CONCERN_LABEL: Record<SajuAnalysisRequestConcernCategory, string> = {
  LOVE: '연애운',
  CAREER: '취업운',
  WEALTH: '재물운',
  STUDY: '학업운',
  HEALTH: '건강운',
  RELATIONSHIP: '관계운',
};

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
