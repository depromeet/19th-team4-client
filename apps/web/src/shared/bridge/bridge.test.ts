import { BRIDGE_EVENT, serializeBridgeMessage } from '@moun/shared/bridge';

import { requestApp } from './bridge';

afterEach(() => {
  delete window.ReactNativeWebView;
});

describe('requestApp', () => {
  it('브라우저에서는 바로 null 이다', async () => {
    await expect(requestApp('app.info')).resolves.toBeNull();
  });

  it('앱이 같은 id 로 보낸 응답을 돌려준다', async () => {
    const payload = { platform: 'ios', appVersion: '1.0.0' } as const;
    window.ReactNativeWebView = {
      postMessage: (raw) => {
        const { id } = JSON.parse(raw) as { id: string };
        queueMicrotask(() =>
          window.dispatchEvent(
            new CustomEvent(BRIDGE_EVENT, {
              detail: serializeBridgeMessage({ type: 'response', id, payload }),
            }),
          ),
        );
      },
    };
    await expect(requestApp('app.info')).resolves.toEqual(payload);
  });
});
