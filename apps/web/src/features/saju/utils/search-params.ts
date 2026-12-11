import { parseAsStringLiteral } from 'nuqs';

import { TOPIC_SLUGS } from './topic';

export const analyzingSearchParams = { topic: parseAsStringLiteral(TOPIC_SLUGS) };
