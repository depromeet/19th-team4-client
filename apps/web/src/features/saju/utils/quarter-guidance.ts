/** '1분기: 내용' → ['1분기', '내용']. 형식이 다르면 순서로 이름을 붙인다. */
export function splitQuarterGuidance(text: string, index: number): [label: string, body: string] {
  const match = /^([^:：]{1,10})[:：]\s*(.+)$/s.exec(text);
  return match?.[1] && match[2] ? [match[1], match[2]] : [`${index + 1}분기`, text];
}

/** 점수가 가장 높은 분기의 순서. 점수가 없으면 -1. */
export function peakQuarterIndex(scores: readonly number[]) {
  return scores.length > 0 ? scores.indexOf(Math.max(...scores)) : -1;
}
