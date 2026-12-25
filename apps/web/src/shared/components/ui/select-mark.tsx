import { Icon } from './icon';

/**
 * 선택 줄 앞의 22px 표시. 하나만 고르면 점(radio), 여러 개면 체크(check).
 * 감싸는 요소에 `group/row` 를 주면 안의 체크박스(`:checked`)나 자신의 `data-checked` 상태를 따른다.
 */
export function SelectMark({ type }: { type: 'radio' | 'check' }) {
  return (
    <span
      aria-hidden
      className="grid size-5.5 shrink-0 place-items-center rounded-full border border-[#8fadd3] bg-[#8fadd3]/12 text-label-inverse group-has-checked/row:border-transparent group-has-checked/row:bg-label-normal group-data-checked/row:border-transparent group-data-checked/row:bg-label-normal motion-safe:transition-colors"
    >
      {type === 'radio' ? (
        <span className="size-2 rounded-full bg-current opacity-0 group-data-checked/row:opacity-100" />
      ) : (
        <Icon
          name="check"
          size={18}
          className="size-3.5 opacity-0 group-has-checked/row:opacity-100"
        />
      )}
    </span>
  );
}
