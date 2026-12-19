import { describe, expect, it } from 'vitest';

import { decideNavigation, getOrigin } from './decide-navigation';

const webOrigin = 'http://192.168.0.10:3000';
const decide = (url: string, isTopFrame = true) => decideNavigation({ url, webOrigin, isTopFrame });

describe('getOrigin', () => {
  it('http(s) 주소의 origin 을 소문자로 돌려준다', () => {
    expect(getOrigin('HTTPS://Example.com:8080/a?b#c')).toBe('https://example.com:8080');
    expect(getOrigin('mailto:a@b.c')).toBeNull();
  });
});

describe('decideNavigation', () => {
  it('우리 웹은 WebView 안에서 연다', () => {
    expect(decide('http://192.168.0.10:3000/home?x=1')).toBe('allow');
  });

  it('카카오 로그인 페이지는 WebView 안에서 연다', () => {
    expect(decide('https://kauth.kakao.com/oauth/authorize?client_id=1')).toBe('allow');
    expect(decide('https://accounts.kakao.com/login')).toBe('allow');
  });

  it('카카오처럼 보이는 다른 도메인과 http 는 외부로 넘긴다', () => {
    expect(decide('https://kakao.com.evil.com/')).toBe('external');
    expect(decide('http://kauth.kakao.com/')).toBe('external');
  });

  it('다른 사이트와 메일·전화·카카오톡은 외부로 넘긴다', () => {
    expect(decide('https://example.com')).toBe('external');
    expect(decide('mailto:a@b.c')).toBe('external');
    expect(decide('tel:0212345678')).toBe('external');
    expect(decide('kakaotalk://login')).toBe('external');
  });

  it('위험한 스킴은 막는다', () => {
    expect(decide('javascript:alert(1)')).toBe('block');
    expect(decide('intent://x#Intent;end')).toBe('block');
    expect(decide('file:///etc/passwd')).toBe('block');
  });

  it('하위 프레임과 about:blank 는 건드리지 않는다', () => {
    expect(decide('https://example.com/embed', false)).toBe('allow');
    expect(decide('about:blank')).toBe('allow');
  });
});
