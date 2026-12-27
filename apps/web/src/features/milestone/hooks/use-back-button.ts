'use client';

import { useEffect, useEffectEvent } from 'react';

/** 떠 있는 동안 기기 뒤로 가기를 onBack 으로 받는다. 같은 주소 기록을 하나 더 쌓아 두고 닫을 때 지운다. */
export function useBackButton(onBack: () => void) {
  const back = useEffectEvent(onBack);

  useEffect(() => {
    let pushed = false;
    const push = () => {
      history.pushState(history.state, '');
      pushed = true;
    };
    // StrictMode 가 effect 를 두 번 돌려도 기록이 하나만 남도록 미룬다.
    const timer = setTimeout(push);
    const onPopState = () => {
      push();
      back();
    };
    window.addEventListener('popstate', onPopState);
    return () => {
      clearTimeout(timer);
      window.removeEventListener('popstate', onPopState);
      if (pushed) history.back();
    };
  }, []);
}
