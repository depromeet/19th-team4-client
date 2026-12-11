import type { Topic } from '@moun/api';

/** URL 에는 소문자로 쓴다. (/saju/analyzing?topic=career) */
export const TOPIC_SLUGS = ['love', 'career', 'money', 'study', 'health', 'relationship'] as const;
type TopicSlug = (typeof TOPIC_SLUGS)[number];

export function topicFromSlug(slug: TopicSlug | null): Topic | null {
  return slug ? (slug.toUpperCase() as Topic) : null;
}

/** 분석 로딩 마지막 단계에서 먼저 살펴볼 운 */
const TOPIC_FORTUNE: Record<Topic, string> = {
  LOVE: '연애운',
  CAREER: '취업운',
  MONEY: '재물운',
  STUDY: '학업운',
  HEALTH: '건강운',
  RELATIONSHIP: '관계운',
};

export function analysisSteps(topic: Topic | null, nextYear: number) {
  return [
    '타고난 기운 읽기',
    '지난 1년 돌아보기',
    `${nextYear}년 흐름 그리기`,
    topic ? `${TOPIC_FORTUNE[topic]} 먼저 살펴보기` : '올해 운 먼저 살펴보기',
  ];
}
