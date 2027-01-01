import type { SajuAnalysisRequestConcernCategory } from '@moun/api/server';

import { CONCERN_LABEL } from '@/shared/utils/concern';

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
