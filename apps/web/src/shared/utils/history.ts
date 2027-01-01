/** 이 사이트 안에서 돌아갈 기록이 있는지 */
export function canGoBack(): boolean {
  // Navigation API는 같은 출처의 기록만 센다. 미지원 브라우저는 길이로 추정한다.
  return window.navigation?.canGoBack ?? window.history.length > 1;
}

let backGuard: (() => boolean) | undefined;

/**
 * 화면의 뒤로 가기 버튼과 앱이 전달한 뒤로 가기를 가로챈다. guard 가 true 를 돌려주면 이동하지 않는다.
 * 브라우저 버튼이나 스와이프로 되돌아가는 것은 막지 못한다.
 */
export function guardBack(guard: () => boolean) {
  backGuard = guard;
  return () => {
    if (backGuard === guard) backGuard = undefined;
  };
}

export const isBackBlocked = () => backGuard?.() ?? false;
