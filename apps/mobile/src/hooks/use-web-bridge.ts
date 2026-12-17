import {
  type AppToWebMessage,
  BRIDGE_EVENT,
  isInternalPath,
  serializeBridgeMessage,
} from '@moun/shared/bridge';
import Constants from 'expo-constants';
import * as Linking from 'expo-linking';
import { router } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import { BackHandler, Platform } from 'react-native';
import type { WebView, WebViewMessageEvent, WebViewNavigation } from 'react-native-webview';

import { getWebUrl } from '@/utils/get-web-url';
import { handleWebMessage } from '@/utils/handle-web-message';
import { tokenStorage } from '@/utils/token-storage';

const WEB_ORIGIN = new URL(getWebUrl('/')).origin;

/** 토큰이 오가므로 우리 웹 페이지와만 통신한다. (카카오 로그인 같은 외부 페이지 제외) */
const isWebPage = (url: string) => url === WEB_ORIGIN || url.startsWith(`${WEB_ORIGIN}/`);

/**
 * WebView 에 펼쳐 넣을 브릿지 props 를 만듭니다.
 * @param path 열 웹 경로. 바뀌면 웹 안에서 이동합니다. (딥링크)
 */
export function useWebBridge(path?: string) {
  const ref = useRef<WebView<object>>(null);
  const ready = useRef(false);
  const canGoBack = useRef(false);
  const onWebPage = useRef(true);
  const [initialPath] = useState(() => (isInternalPath(path) ? path : '/'));
  const [source] = useState(() => ({ uri: getWebUrl(initialPath) }));
  // 처음 연 경로는 source 로 이미 열었으므로 다시 보내지 않는다.
  const openedPath = useRef<string | undefined>(initialPath);
  const pendingPath = useRef<string | null>(null);

  const send = useCallback((message: AppToWebMessage) => {
    const detail = JSON.stringify(serializeBridgeMessage(message));
    // 응답을 만드는 사이에 다른 사이트로 이동했으면 전달하지 않는다.
    ref.current?.injectJavaScript(`
      if (window.location.origin === ${JSON.stringify(WEB_ORIGIN)}) {
        window.dispatchEvent(new CustomEvent(${JSON.stringify(BRIDGE_EVENT)}, { detail: ${detail} }));
      }
      true;
    `);
  }, []);

  /** 웹이 준비됐으면 기다리던 딥링크를 보낸다. */
  const flushPath = useCallback(() => {
    if (!ready.current || pendingPath.current === null) return;
    send({ type: 'navigation.go', payload: { path: pendingPath.current } });
    pendingPath.current = null;
  }, [send]);

  useEffect(() => {
    if (path === undefined) return;
    if (path !== openedPath.current && isInternalPath(path)) {
      pendingPath.current = path;
      flushPath();
    }
    openedPath.current = undefined;
    // 같은 링크를 다시 열어도 이동하도록 파라미터를 비운다.
    router.setParams({ path: undefined });
  }, [path, flushPath]);

  useEffect(() => {
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      if (ready.current && onWebPage.current) {
        send({ type: 'navigation.back' });
        return true;
      }
      if (!canGoBack.current) return false;
      ref.current?.goBack();
      return true;
    });
    return () => subscription.remove();
  }, [send]);

  const onMessage = (event: WebViewMessageEvent) => {
    if (!isWebPage(event.nativeEvent.url)) return;
    handleWebMessage(event.nativeEvent.data, {
      getTokens: tokenStorage.get,
      setTokens: tokenStorage.set,
      clearTokens: tokenStorage.clear,
      getAppInfo: () => ({
        platform: Platform.OS === 'ios' ? 'ios' : 'android',
        appVersion: Constants.expoConfig?.version ?? '0.0.0',
      }),
      openExternal: (url) => Linking.openURL(url),
      exit: () => BackHandler.exitApp(),
      ready: () => {
        ready.current = true;
        flushPath();
      },
      send,
    }).catch((error: unknown) => console.warn('브릿지 메시지 처리 실패', error));
  };

  return {
    ref,
    source,
    onMessage,
    // 새 문서를 읽으면 웹이 다시 bridge.ready 를 보낼 때까지 기다린다.
    onLoadStart: () => {
      ready.current = false;
    },
    onNavigationStateChange: (state: WebViewNavigation) => {
      canGoBack.current = state.canGoBack;
      onWebPage.current = isWebPage(state.url);
    },
  };
}
