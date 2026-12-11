import { z } from 'zod';

import { textLength } from './text';

export const WISH_MAX_LENGTH = 20;

/** 소원 문구. 직접 입력·추천 저장·초안 복원에서 같은 규칙을 쓴다. */
export const wishTextSchema = z
  .string()
  .trim()
  .min(1)
  .refine((text) => textLength(text) <= WISH_MAX_LENGTH);
