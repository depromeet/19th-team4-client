/** 서울 자정부터 지난 분과 해당 구간의 운세 점수 */
export type RhythmSegment = { start: number; end: number; score: number };

export type TodayFortune = {
  /** 운세 날짜 (YYYY-MM-DD) */
  date: string;
  /** 일진 표기 (예: 갑자일(甲子日)) */
  dayPillar: string;
  /** 오늘 운세 한 줄 제목 */
  title: string;
  /** 구간 점수가 비면 차트를 숨긴다 */
  rhythm: RhythmSegment[] | null;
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
