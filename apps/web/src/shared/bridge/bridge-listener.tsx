'use client';

import type { Route } from 'next';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

import { canGoBack, isBackBlocked } from '@/shared/utils/history';

import { postToApp, subscribeApp } from './bridge';

/** 앱이 요청한 화면 이동을 Next.js 라우터로 처리한다. */
export function BridgeListener() {
  const router = useRouter();

  useEffect(() => {
    const unsubscribe = subscribeApp((message) => {
      if (message.type === 'navigation.go') router.push(message.payload.path as Route);
      if (message.type === 'navigation.back') {
        if (isBackBlocked()) return;
        if (canGoBack()) router.back();
        else postToApp({ type: 'navigation.exit' });
      }
    });
    postToApp({ type: 'bridge.ready' });
    return unsubscribe;
  }, [router]);

  return null;
}
