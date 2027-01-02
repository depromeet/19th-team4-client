const STORAGE_KEY = 'moun:mission:redraw-guide-seen';

/** 이 브라우저에 처음으로 안내를 본 기록을 남겼을 때만 true 를 돌려준다. */
export function markRedrawGuideSeen() {
  try {
    if (localStorage.getItem(STORAGE_KEY)) return false;
    localStorage.setItem(STORAGE_KEY, '1');
    return true;
  } catch {
    // 저장소가 차단되면 진입할 때마다 안내가 뜨지 않도록 생략한다.
    return false;
  }
}
