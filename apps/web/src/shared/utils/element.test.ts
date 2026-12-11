import { ELEMENT_NAME, withParticle } from './element';

describe('withParticle', () => {
  it('받침이 있으면 앞 조사, 없으면 뒤 조사를 붙인다', () => {
    expect(withParticle(ELEMENT_NAME.FIRE, '이', '가')).toBe('불이');
    expect(withParticle(ELEMENT_NAME.WOOD, '이', '가')).toBe('나무가');
    expect(withParticle(ELEMENT_NAME.METAL, '을', '를')).toBe('쇠를');
    expect(withParticle(ELEMENT_NAME.EARTH, '을', '를')).toBe('흙을');
  });

  it('한글이 아니면 받침이 없는 것으로 본다', () => {
    expect(withParticle('A', '이', '가')).toBe('A가');
  });
});
