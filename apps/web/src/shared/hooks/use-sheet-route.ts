import type { Route } from 'next';
import { useRouter } from 'next/navigation';
import { useRef } from 'react';

/**
 * 시트를 주소에 남겨, 뒤로 가기로 닫고 새로고침해도 이어서 보이게 한다.
 * 이 화면에서 연 시트는 기록을 되돌려 닫고, 주소로 바로 열린 시트는 closedHref 로 바꿔 닫는다.
 */
export function useSheetRoute(closedHref: Route) {
  const router = useRouter();
  const pushed = useRef(false);

  const openSheet = (href: Route) => {
    pushed.current = true;
    router.push(href);
  };
  const closeSheet = () => {
    if (pushed.current) router.back();
    else router.replace(closedHref);
    pushed.current = false;
  };
  return { openSheet, closeSheet };
}
