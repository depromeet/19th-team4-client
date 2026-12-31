/** 한 줄로 두는 길이. 넘으면 두 줄로 나눈다. */
const SINGLE_LINE_MAX = 10;

/** 소원을 가운데에 가장 가까운 띄어쓰기에서 두 줄로 나눈다. 같으면 윗줄을 길게 둔다. */
export function splitWishLines(wish: string): string[] {
  if (wish.length <= SINGLE_LINE_MAX) return [wish];
  const middle = (wish.length - 1) / 2;
  let best = -1;
  for (let index = wish.indexOf(' '); index !== -1; index = wish.indexOf(' ', index + 1)) {
    if (best === -1 || Math.abs(index - middle) <= Math.abs(best - middle)) best = index;
  }
  return best === -1 ? [wish] : [wish.slice(0, best), wish.slice(best + 1)];
}
