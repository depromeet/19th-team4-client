const YEAR = new Intl.DateTimeFormat('en-US', { timeZone: 'Asia/Seoul', year: 'numeric' });

/** 한국 날짜로 본 해의 이름. 10–12월에는 올해·내년, 1–9월에는 작년·올해로 읽힌다. */
export function yearLabel(year: number, now = new Date()) {
  const distance = year - Number(YEAR.format(now));
  return { [-1]: '작년', 0: '올해', 1: '내년' }[distance] ?? `${year}년`;
}
