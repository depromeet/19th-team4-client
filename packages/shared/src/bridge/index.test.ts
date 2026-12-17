import { describe, expect, it } from 'vitest';

import {
  isInternalPath,
  parseAppToWebMessage,
  parseWebToAppMessage,
  serializeBridgeMessage,
} from '.';

describe('bridge', () => {
  it('직렬화한 메시지를 그대로 읽는다', () => {
    const message = {
      type: 'auth.set',
      payload: { accessToken: 'a', refreshToken: 'r' },
    } as const;
    expect(parseWebToAppMessage(serializeBridgeMessage(message))).toEqual(message);
  });

  it('버전·형식이 틀린 메시지는 무시한다', () => {
    for (const raw of [
      '{',
      'null',
      JSON.stringify({ v: 2, type: 'auth.clear' }),
      JSON.stringify({ v: 1, type: 'auth.get' }),
      JSON.stringify({ v: 1, type: 'auth.set', payload: { accessToken: 'a' } }),
      JSON.stringify({
        v: 1,
        type: 'navigation.open-external',
        payload: { url: 'javascript:1' },
      }),
    ]) {
      expect(parseWebToAppMessage(raw)).toBeNull();
    }
  });

  it('웹 밖으로 나가는 경로는 허용하지 않는다', () => {
    expect(isInternalPath('/home?stacked=1')).toBe(true);
    for (const path of ['//evil.com', '/\\evil.com', '/\t/evil.com', 'https://evil.com', 'home']) {
      expect(isInternalPath(path)).toBe(false);
    }
    expect(
      parseAppToWebMessage(
        JSON.stringify({ v: 1, type: 'navigation.go', payload: { path: '//evil.com' } }),
      ),
    ).toBeNull();
  });
});
