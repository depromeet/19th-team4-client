/**
 * 하나만 고르는 줄 앞의 22px 표시.
 * 감싸는 요소에 `group/row` 를 주면 그 요소의 `data-checked` 상태를 따른다.
 */
export function SelectMark() {
  return (
    <span
      aria-hidden
      className="grid size-5.5 shrink-0 place-items-center rounded-full border border-[#8fadd3] bg-[#8fadd3]/12 text-label-inverse group-data-checked/row:border-transparent group-data-checked/row:bg-label-normal motion-safe:transition-colors"
    >
      <span className="size-2 rounded-full bg-current opacity-0 group-data-checked/row:opacity-100" />
    </span>
  );
}
