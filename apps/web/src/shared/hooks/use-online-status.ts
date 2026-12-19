import { onlineManager } from '@tanstack/react-query';
import { useSyncExternalStore } from 'react';

/**
 * 브라우저의 온라인 여부. Query 가 요청을 멈추는 기준(onlineManager)과 같이 바뀐다.
 * 서버 렌더링 중에는 온라인으로 간주한다
 */
export function useOnlineStatus() {
  return useSyncExternalStore(
    onlineManager.subscribe,
    () => onlineManager.isOnline(),
    () => true,
  );
}
