import { serializeBridgeMessage } from '@moun/shared/bridge';
import { describe, expect, it, vi } from 'vitest';

import { type BridgeHost, handleWebMessage } from './handle-web-message';

const tokens = { accessToken: 'a', refreshToken: 'r' };

function createHost(): BridgeHost {
  return {
    getTokens: vi.fn(async () => tokens),
    setTokens: vi.fn(async () => {}),
    clearTokens: vi.fn(async () => {}),
    getAppInfo: () => ({ platform: 'ios', appVersion: '1.0.0' }),
    openExternal: vi.fn(async () => {}),
    exit: vi.fn(),
    ready: vi.fn(),
    send: vi.fn(),
  };
}

describe('handleWebMessage', () => {
  it('저장한 토큰을 요청 id 와 함께 돌려준다', async () => {
    const host = createHost();
    await handleWebMessage(serializeBridgeMessage({ type: 'auth.get', id: '1' }), host);
    expect(host.send).toHaveBeenCalledWith({ type: 'response', id: '1', payload: tokens });
  });

  it('로그인과 로그아웃을 저장소에 반영한다', async () => {
    const host = createHost();
    await handleWebMessage(serializeBridgeMessage({ type: 'auth.set', payload: tokens }), host);
    await handleWebMessage(serializeBridgeMessage({ type: 'auth.clear' }), host);
    expect(host.setTokens).toHaveBeenCalledWith(tokens);
    expect(host.clearTokens).toHaveBeenCalled();
  });
});
