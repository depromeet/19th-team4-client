import type { Element } from '@moun/api';

/** 오행 표기. 사주 결과는 한글 이름, 미션은 한자를 쓴다. */
export const ELEMENT_NAME: Record<Element, string> = {
  WOOD: '나무',
  FIRE: '불',
  EARTH: '흙',
  METAL: '쇠',
  WATER: '물',
};

export const ELEMENT_HANJA: Record<Element, string> = {
  WOOD: '木',
  FIRE: '火',
  EARTH: '土',
  METAL: '金',
  WATER: '水',
};

/** 표시 순서 (상생 순서: 나무 → 불 → 흙 → 쇠 → 물) */
export const ELEMENT_ORDER: readonly Element[] = ['WOOD', 'FIRE', 'EARTH', 'METAL', 'WATER'];

function hasFinalConsonant(word: string) {
  const code = word.charCodeAt(word.length - 1) - 0xac00;
  return code >= 0 && code <= 11171 && code % 28 !== 0;
}

/** 받침에 맞는 조사를 붙인다. withParticle('불', '이', '가') → '불이' */
export function withParticle(word: string, withFinal: string, withoutFinal: string) {
  return `${word}${hasFinalConsonant(word) ? withFinal : withoutFinal}`;
}
