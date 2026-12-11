import type { Element, SajuCalculationFiveElements } from '@moun/api';

import { ELEMENT_ORDER } from '@/shared/utils/element';

/** 서버의 오행 개수(없는 기운은 빠질 수 있음)를 다섯 기운이 모두 있는 형태로 만든다. */
export function toElementCounts(
  fiveElements: SajuCalculationFiveElements,
): Record<Element, number> {
  return Object.fromEntries(
    ELEMENT_ORDER.map((element) => [element, fiveElements[element] ?? 0]),
  ) as Record<Element, number>;
}
