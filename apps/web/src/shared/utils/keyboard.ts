import type { KeyboardEvent } from 'react';

/** '다음'으로 넘어가는 Enter 인지. 줄바꿈(Shift+Enter)과 한글 조합을 끝내는 Enter 는 뺀다. */
export function isSubmitEnter(event: KeyboardEvent) {
  return (
    event.key === 'Enter' &&
    !event.shiftKey &&
    !event.nativeEvent.isComposing &&
    // 사파리는 조합을 끝낸 Enter 의 isComposing 이 false 라서 keyCode 로 가려낸다.
    event.nativeEvent.keyCode !== 229
  );
}
