import { type AppInfo, type AppToWebMessage, parseWebToAppMessage } from '@moun/shared/bridge';

export interface BridgeHost {
  getAppInfo: () => AppInfo;
  openExternal: (url: string) => Promise<unknown>;
  exit: () => void;
  ready: () => void;
  send: (message: AppToWebMessage) => void;
}

/** 웹이 보낸 메시지 하나를 처리한다. */
export async function handleWebMessage(raw: string, host: BridgeHost): Promise<void> {
  const message = parseWebToAppMessage(raw);
  if (!message) return;

  switch (message.type) {
    case 'bridge.ready':
      return host.ready();
    case 'app.info':
      return host.send({ type: 'response', id: message.id, payload: host.getAppInfo() });
    case 'navigation.exit':
      return host.exit();
    case 'navigation.open-external':
      await host.openExternal(message.payload.url);
  }
}
