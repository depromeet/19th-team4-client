/** falsy 값을 걸러내고 클래스 이름을 공백으로 합친다 */
export function cn(...classNames: Array<string | false | null | undefined>) {
  return classNames.filter(Boolean).join(' ');
}
