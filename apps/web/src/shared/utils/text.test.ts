import { isResourceId, textLength } from './text';

describe('textLength', () => {
  it('이모지를 한 글자로 센다', () => {
    expect(textLength('합격🍀')).toBe(3);
  });
});

describe('isResourceId', () => {
  it('영문·숫자·-·_ 만 받는다', () => {
    expect(isResourceId('reading-new-abc_1')).toBe(true);
    expect(isResourceId('a/wish-suggestions')).toBe(false);
    expect(isResourceId('')).toBe(false);
    expect(isResourceId(undefined)).toBe(false);
  });
});
