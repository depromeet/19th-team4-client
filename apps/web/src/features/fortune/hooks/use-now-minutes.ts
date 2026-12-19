import { useSyncExternalStore } from 'react';

import { seoulNow } from '@/features/fortune/utils/seoul-now';

const readNowMinutes = () => seoulNow().minutes;

let snapshot: number | null = null;

/**
 * 화면에 들어온 시점(또는 앱이 다시 보이게 된 시점)의 서울 현재 시각.
 * 계속 흐르는 시계가 아니라 진입 시점 기준이며, 다시 구독하거나 화면으로 돌아올 때만 갱신한다.
 */
function subscribe(onChange: () => void) {
  snapshot = readNowMinutes();

  const handleVisibilityChange = () => {
    if (document.visibilityState !== 'visible') return;
    snapshot = readNowMinutes();
    onChange();
  };
  document.addEventListener('visibilitychange', handleVisibilityChange);
  return () => document.removeEventListener('visibilitychange', handleVisibilityChange);
}

function getSnapshot() {
  snapshot ??= readNowMinutes();
  return snapshot;
}

/** 서버에서는 기기 시각을 알 수 없으므로 null ('지금' 표시 없이 렌더링) */
function getServerSnapshot() {
  return null;
}

/** 0시 기준 분(0~1439). 서버 렌더링·하이드레이션 중에는 null */
export function useNowMinutes(): number | null {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
