/** 서울(UTC+9) 기준 오늘 날짜(YYYY-MM-DD)와 0시부터 지난 분. 운세의 날짜와 시간은 서울 기준이다 */
export function seoulNow() {
  const seoul = new Date(Date.now() + 9 * 60 * 60 * 1000);
  return {
    date: seoul.toISOString().slice(0, 10),
    minutes: seoul.getUTCHours() * 60 + seoul.getUTCMinutes(),
  };
}
