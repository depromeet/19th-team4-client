const WEEKDAYS = ['일', '월', '화', '수', '목', '금', '토'] as const;

/** 'YYYY-MM-DD' → '11월 26일 목요일' (시간대 영향 없이 날짜 그대로) */
export function formatFortuneDate(date: string): string {
  const [year = 0, month = 1, day = 1] = date.split('-').map(Number);
  const weekday = WEEKDAYS[new Date(year, month - 1, day).getDay()] ?? '';
  return `${month}월 ${day}일 ${weekday}요일`;
}
