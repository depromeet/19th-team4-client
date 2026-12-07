import { cn } from './cn';

describe('cn', () => {
  it('조건부 클래스를 합치고, 충돌하는 클래스는 뒤의 것만 남긴다', () => {
    expect(cn('px-4 py-2', false, null, 'px-6')).toBe('py-2 px-6');
  });

  it('테마에 더한 글자 크기는 글자 색과 충돌하지 않는다', () => {
    expect(cn('text-body-md', 'text-label-normal')).toBe('text-body-md text-label-normal');
    expect(cn('text-body-md', 'text-caption')).toBe('text-caption');
  });
});
