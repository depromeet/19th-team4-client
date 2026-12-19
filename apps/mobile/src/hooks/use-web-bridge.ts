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
import type {
  WebView,
  WebViewMessageEvent,
  WebViewNavigation,
  WebViewProps,
} from 'react-native-webview';

import { decideNavigation, getOrigin } from '@/utils/decide-navigation';
import { getWebUrl } from '@/utils/get-web-url';
import { handleWebMessage } from '@/utils/handle-web-message';
import { tokenStorage } from '@/utils/token-storage';

const WEB_ORIGIN = getOrigin(getWebUrl('/')) ?? '';

/** 토큰이 오가므로 우리 웹 페이지와만 통신한다. (카카오 로그인 같은 외부 페이지 제외) */
const isWebPage = (url: string) => getOrigin(url) === WEB_ORIGIN;

/** 해시를 뺀 주소. 지금 보는 문서의 오류인지 비교할 때 쓴다. */
const withoutHash = (url: string) => url.split('#')[0];

/**
 * WebView 에 펼쳐 넣을 props 와 오류 상태를 만듭니다. (브릿지, 이동 제한, 오류·프로세스 복구)
 * @param path 열 웹 경로. 바뀌면 웹 안에서 이동합니다. (딥링크)
 */
export function useWebBridge(path?: string) {
  const ref = useRef<WebView<object>>(null);
  const ready = useRef(false);
  const canGoBack = useRef(false);
  const onWebPage = useRef(true);
  const currentUrl = useRef('');
  const [failed, setFailed] = useState(false);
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

  /** 웹이 다시 bridge.ready 를 보낼 때까지 기다린다. */
  const reload = () => {
    ready.current = false;
    ref.current?.reload();
  };

  const webViewProps: WebViewProps = {
    source,
    onMessage,
    // 새 문서를 읽으면 웹이 다시 bridge.ready 를 보낼 때까지 기다린다.
    onLoadStart: (event) => {
      ready.current = false;
      currentUrl.current = event.nativeEvent.url;
      setFailed(false);
    },
    onNavigationStateChange: (state: WebViewNavigation) => {
      canGoBack.current = state.canGoBack;
      onWebPage.current = isWebPage(state.url);
      currentUrl.current = state.url;
    },
    // 문서를 읽지 못한 경우. (네트워크 끊김, 서버 오류)
    onError: () => setFailed(true),
    // 이미지·API 같은 하위 요청의 오류는 무시하고, 지금 보는 문서의 오류만 다룬다.
    onHttpError: (event) => {
      const { statusCode, url } = event.nativeEvent;
      if (statusCode >= 400 && withoutHash(url) === withoutHash(currentUrl.current)) {
        setFailed(true);
      }
    },
    onShouldStartLoadWithRequest: (request) => {
      const decision = decideNavigation({
        url: request.url,
        webOrigin: WEB_ORIGIN,
        isTopFrame: request.isTopFrame,
      });
      if (decision === 'external') {
        Linking.openURL(request.url).catch(() => console.warn('외부 주소를 열 수 없음'));
      }
      return decision === 'allow';
    },
    // 백그라운드에 오래 있다가 OS 가 웹 프로세스를 종료하면 흰 화면이 된다.
    onContentProcessDidTerminate: reload,
    onRenderProcessGone: reload,
    allowsBackForwardNavigationGestures: true,
    bounces: false,
  };

  return {
    ref,
    webViewProps,
    failed,
    retry: () => {
      setFailed(false);
      reload();
    },
  };
}
