/** 라이트 테마인지 (theme.css 와 같은 조건: 라이트 선호이고 다크로 고정한 화면이 아님) */
export const isLightTheme = () =>
  Boolean(window.matchMedia?.('(prefers-color-scheme: light)').matches) &&
  !document.querySelector('[data-theme="dark"]');
