import 'react';

declare module 'react' {
  interface CSSProperties {
    /** style 로 CSS 변수를 넘길 수 있게 한다. */
    [variable: `--${string}`]: string | number | undefined;
  }
}
