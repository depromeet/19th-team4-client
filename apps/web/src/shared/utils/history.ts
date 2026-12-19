/** 이 사이트 안에서 돌아갈 기록이 있는지 */
export function canGoBack(): boolean {
  // Navigation API는 같은 출처의 기록만 센다. 미지원 브라우저는 길이로 추정한다.
  return window.navigation?.canGoBack ?? window.history.length > 1;
}
