import { serializeBridgeMessage } from '@moun/shared/bridge';
import { describe, expect, it, vi } from 'vitest';

import { type BridgeHost, handleWebMessage } from './handle-web-message';

function createHost(): BridgeHost {
  return {
    getAppInfo: () => ({ platform: 'ios', appVersion: '1.0.0' }),
    openExternal: vi.fn(async () => {}),
    exit: vi.fn(),
    ready: vi.fn(),
    send: vi.fn(),
  };
}

describe('handleWebMessage', () => {
  it('앱 정보를 요청 id 와 함께 돌려준다', async () => {
    const host = createHost();
    await handleWebMessage(serializeBridgeMessage({ type: 'app.info', id: '1' }), host);
    expect(host.send).toHaveBeenCalledWith({
      type: 'response',
      id: '1',
      payload: { platform: 'ios', appVersion: '1.0.0' },
    });
  });

  it('외부 주소 열기를 앱에 맡긴다', async () => {
    const host = createHost();
    const url = 'https://example.com';
    await handleWebMessage(
      serializeBridgeMessage({ type: 'navigation.open-external', payload: { url } }),
      host,
    );
    expect(host.openExternal).toHaveBeenCalledWith(url);
  });
});
