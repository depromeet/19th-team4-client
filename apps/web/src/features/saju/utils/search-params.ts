import { parseAsString, parseAsStringLiteral } from 'nuqs';

import { TOPIC_SLUGS } from './topic';

/** /saju/analyzing 의 query. reading 은 분석을 만든 뒤 채워 새로고침해도 이어서 기다린다. */
export const analyzingSearchParams = {
  topic: parseAsStringLiteral(TOPIC_SLUGS),
  reading: parseAsString,
};
