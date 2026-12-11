/** 한 장의 스크롤 범위 (문서 좌표). 장 안에서는 top~end 를 자유롭게 스크롤한다. */
export type SectionRange = { top: number; end: number };

/** end 는 장의 아래 끝이 화면 아래에 닿는 위치 */
export function sectionRanges(
  sections: readonly { top: number; height: number }[],
  viewportHeight: number,
  maxScroll: number,
): SectionRange[] {
  return sections.map(({ top, height }) => {
    const start = Math.min(top, maxScroll);
    return { top: start, end: Math.max(start, Math.min(top + height - viewportHeight, maxScroll)) };
  });
}

export function sectionIndexAt(ranges: readonly SectionRange[], y: number) {
  let index = 0;
  while (index < ranges.length - 1 && ranges[index + 1]!.top <= y + 2) index++;
  return index;
}

/** 터치가 멈춘 뒤 붙을 위치. 경계를 70px(또는 간격의 15%) 넘었으면 이웃 장, 아니면 제자리. 붙을 필요가 없으면 null */
export function settleTarget(
  ranges: readonly SectionRange[],
  start: number,
  y: number,
): number | null {
  const section = ranges[start];
  if (!section) return null;
  if (y > section.end + 1) {
    const next = ranges[start + 1];
    if (!next) return null;
    return y - section.end > Math.min(70, (next.top - section.end) * 0.15) ? next.top : section.end;
  }
  if (y < section.top - 1) {
    const prev = ranges[start - 1];
    if (!prev) return null;
    return section.top - y > Math.min(70, (section.top - prev.end) * 0.15) ? prev.end : section.top;
  }
  return null;
}
