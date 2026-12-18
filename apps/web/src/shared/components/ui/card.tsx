import type { HTMLAttributes } from 'react';

import { cn } from '@/shared/utils/cn';

/** 검정 바탕 위의 반투명 카드 (Figma: fill white 6%, radius 16) */
export function Card({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn('rounded-16 bg-background-card', className)} {...props} />;
}
