/** 주춧돌 화면에서 본 돌의 자리와 크기 (화면 좌표) */
export type DropOrigin = { x: number; y: number; width: number };

let origin: DropOrigin | null = null;

/** 여백(padding)을 뺀, 눈에 보이는 돌의 자리 */
export function stoneRect(image: HTMLImageElement) {
  const box = image.getBoundingClientRect();
  const style = getComputedStyle(image);
  const left = parseFloat(style.paddingLeft) || 0;
  const right = parseFloat(style.paddingRight) || 0;
  const top = parseFloat(style.paddingTop) || 0;
  const bottom = parseFloat(style.paddingBottom) || 0;
  return new DOMRect(
    box.left + left,
    box.top + top,
    box.width - left - right,
    box.height - top - bottom,
  );
}

/** 주춧돌 화면을 떠나며 돌의 자리를 남긴다. 홈은 그 자리에서부터 돌을 떨어뜨린다. */
export function saveDropOrigin(rect: DOMRect) {
  origin = { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2, width: rect.width };
}

export function readDropOrigin() {
  return origin;
}

export function clearDropOrigin() {
  origin = null;
}

const LIFT_MS = 260;
const FALL_MS = 460;
const BOUNCE_MS = 750;
const TOTAL_MS = LIFT_MS + FALL_MS + BOUNCE_MS;

const at = (ms: number) => ms / TOTAL_MS;
const land = LIFT_MS + FALL_MS;

/**
 * 돌이 살짝 들렸다가 떨어지고 작게 튀며 멈춘다. 돌은 단단해서 찌그러지지 않는다.
 * 그림자는 떨어지는 동안 작고 옅게 나타나 바닥에 닿을 때 가장 넓고 진하다.
 */
export function playFoundationDrop(stone: HTMLImageElement, shadow: HTMLElement, from: DropOrigin) {
  const rect = stoneRect(stone);
  const x = from.x - (rect.left + rect.width / 2);
  const y = from.y - (rect.top + rect.height / 2);
  const scale = from.width / rect.width;
  const ground = 'translate(0px, 0px) scale(1)';
  const fall = 'cubic-bezier(0.5, 0, 0.9, 0.6)';

  // 여백이 치우쳐 있어도 보이는 돌의 가운데를 기준으로 커진다.
  const box = stone.getBoundingClientRect();
  stone.style.transformOrigin = `${rect.left + rect.width / 2 - box.left}px ${rect.top + rect.height / 2 - box.top}px`;

  const drop = stone.animate(
    [
      { offset: 0, transform: `translate(${x}px, ${y}px) scale(${scale})`, easing: 'ease-out' },
      {
        offset: at(LIFT_MS),
        transform: `translate(${x}px, ${y - 18}px) scale(${scale})`,
        easing: fall,
      },
      { offset: at(land), transform: ground, easing: 'ease-out' },
      { offset: at(land + 190), transform: 'translate(0px, -10px) scale(1)', easing: 'ease-in' },
      { offset: at(land + 380), transform: ground, easing: 'ease-out' },
      { offset: at(land + 500), transform: 'translate(0px, -3px) scale(1)', easing: 'ease-in' },
      { offset: at(land + 620), transform: ground },
      { offset: 1, transform: ground },
    ],
    TOTAL_MS,
  );
  const shade = shadow.animate(
    [
      { offset: 0, opacity: 0, transform: 'scaleX(0.3)' },
      { offset: at(LIFT_MS), opacity: 0, transform: 'scaleX(0.3)', easing: fall },
      { offset: at(land), opacity: 1, transform: 'scaleX(1)', easing: 'ease-out' },
      { offset: at(land + 190), opacity: 0.8, transform: 'scaleX(0.92)', easing: 'ease-in' },
      { offset: at(land + 380), opacity: 1, transform: 'scaleX(1)' },
      { offset: 1, opacity: 1, transform: 'scaleX(1)' },
    ],
    TOTAL_MS,
  );
  return () => {
    drop.cancel();
    shade.cancel();
  };
}
