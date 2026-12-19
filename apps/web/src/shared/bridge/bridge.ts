import {
  BRIDGE_EVENT,
  type AppToWebMessage,
  type BridgeRequests,
  type BridgeRequestType,
  parseAppToWebMessage,
  serializeBridgeMessage,
  type WebToAppMessage,
} from '@moun/shared/bridge';
import { v4 as uuidv4 } from 'uuid';

declare global {
  interface Window {
    ReactNativeWebView?: { postMessage: (message: string) => void };
  }
}

const REQUEST_TIMEOUT_MS = 3000;

/** 앱 WebView 안에서 실행 중인지 */
export function isInApp(): boolean {
  return typeof window !== 'undefined' && window.ReactNativeWebView !== undefined;
}

/** 앱에 메시지를 보낸다. 브라우저에서는 아무것도 하지 않는다. */
export function postToApp(message: WebToAppMessage): void {
  if (isInApp()) window.ReactNativeWebView?.postMessage(serializeBridgeMessage(message));
}

/** 앱이 보낸 메시지를 구독한다. 해제 함수를 반환한다. */
export function subscribeApp(listener: (message: AppToWebMessage) => void): () => void {
  const handle = (event: Event) => {
    const message = parseAppToWebMessage((event as CustomEvent<unknown>).detail);
    if (message) listener(message);
  };
  window.addEventListener(BRIDGE_EVENT, handle);
  return () => window.removeEventListener(BRIDGE_EVENT, handle);
}

/** 앱에 요청하고 응답을 기다린다. 브라우저이거나 응답이 없으면 null. */
export function requestApp<T extends BridgeRequestType>(
  type: T,
): Promise<BridgeRequests[T] | null> {
  if (!isInApp()) return Promise.resolve(null);
  return new Promise((resolve) => {
    const id = uuidv4();
    const finish = (value: BridgeRequests[T] | null) => {
      clearTimeout(timer);
      unsubscribe();
      resolve(value);
    };
    const unsubscribe = subscribeApp((message) => {
      if (message.type === 'response' && message.id === id) {
        finish(message.payload as BridgeRequests[T]);
      }
    });
    const timer = setTimeout(() => finish(null), REQUEST_TIMEOUT_MS);
    postToApp({ type, id });
  });
}
