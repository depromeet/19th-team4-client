export type TodayFortune = {
  /** 운세 날짜 (YYYY-MM-DD) */
  date: string;
  /** 일진 표기 (예: 갑자일(甲子日)) */
  dayPillar: string;
  /** 오늘 운세 한 줄 제목 */
  title: string;
  /** 2시간 단위 운세 점수 (0~100) 12개. hour 는 구간 시작 시각(0, 2, …, 22) */
  rhythm: { hour: number; score: number }[];
  message: {
    title: string;
    body: string;
  };
  stats: {
    /** 오늘 좋아요 */
    good: string;
    /** 오늘 조심해요 */
    caution: string;
    /** 지니면 좋아요 */
    lucky: string;
  };
};
