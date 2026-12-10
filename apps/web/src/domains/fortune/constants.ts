/** 시간대별 운세 그래프 구간 (Figma 13. 운세 상세 어노테이션). 시작·끝은 0시 기준 분 */
export const TIME_SEGMENTS = [
  { label: '새벽', start: 0, end: 6 * 60 },
  { label: '아침', start: 6 * 60, end: 9 * 60 },
  { label: '오전', start: 9 * 60, end: 12 * 60 },
  { label: '낮', start: 12 * 60, end: 17 * 60 },
  { label: '저녁', start: 17 * 60, end: 21 * 60 },
  { label: '밤', start: 21 * 60, end: 24 * 60 },
] as const;
