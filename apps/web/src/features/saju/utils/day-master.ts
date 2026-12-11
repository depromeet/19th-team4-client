import type { HeavenlyStem } from '@moun/api';

/** 일간(타고난 중심 기운) 표기. 오행이 붙은 한글 이름과 한자. */
export const DAY_MASTER: Record<HeavenlyStem, { name: string; hanja: string }> = {
  GAP: { name: '갑목', hanja: '甲' },
  EUL: { name: '을목', hanja: '乙' },
  BYEONG: { name: '병화', hanja: '丙' },
  JEONG: { name: '정화', hanja: '丁' },
  MU: { name: '무토', hanja: '戊' },
  GI: { name: '기토', hanja: '己' },
  GYEONG: { name: '경금', hanja: '庚' },
  SIN: { name: '신금', hanja: '辛' },
  IM: { name: '임수', hanja: '壬' },
  GYE: { name: '계수', hanja: '癸' },
};
