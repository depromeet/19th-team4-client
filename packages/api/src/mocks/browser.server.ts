/**
 * 서버 번들용 자리표시자. MSW 워커는 브라우저에서만 동작하므로(msw/browser 는 Node 조건이 없다)
 * 서버 렌더에서 같은 경로를 가져오면 이 모듈을 쓴다. 호출되면 잘못 쓴 것이다.
 */
export const worker = {
  start(): never {
    throw new Error('MSW 브라우저 워커는 브라우저에서만 시작할 수 있습니다.');
  },
};
