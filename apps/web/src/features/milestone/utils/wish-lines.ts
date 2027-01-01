/** 소원 줄바꿈. 단어 단위로, 가장 적은 줄 수(기본 두 줄부터)에 길이를 고르게 나눈다. */
export function balanceLines(
  text: string,
  maxWidth: number,
  measure: (line: string) => number = estimateWidth(17),
  minLines = 2,
) {
  const words = text.trim().split(/\s+/).filter(Boolean);
  if (words.length <= 1) return words;
  for (let lines = Math.min(minLines, words.length); lines <= words.length; lines++) {
    const best = bestSplit(words, lines, measure);
    if (best.width <= maxWidth || lines === words.length) return best.lines;
  }
  return words;
}

/** 단어를 lines 줄로 나누는 모든 경우 중 가장 긴 줄이 가장 짧은 것 */
function bestSplit(words: string[], lines: number, measure: (line: string) => number) {
  let best = { width: Infinity, lines: words };
  const visit = (start: number, left: number, acc: string[]) => {
    if (left === 1) {
      const all = [...acc, words.slice(start).join(' ')];
      const width = Math.max(...all.map(measure));
      if (width < best.width) best = { width, lines: all };
      return;
    }
    for (let end = start + 1; end <= words.length - left + 1; end++)
      visit(end, left - 1, [...acc, words.slice(start, end).join(' ')]);
  };
  visit(0, lines, []);
  return best;
}

/** 글꼴 없이 쓰는 폭 어림값 (Pretendard: 한글 약 0.94em, 공백 0.26em, 그 밖 0.56em) */
export function estimateWidth(fontSize: number) {
  return (line: string) =>
    Array.from(line).reduce((width, char) => {
      if (char === ' ') return width + 0.26 * fontSize;
      if (/[ㄱ-ㆎ가-힣]/.test(char)) return width + 0.94 * fontSize;
      return width + 0.56 * fontSize;
    }, 0);
}
