type SituationListProps = {
  label: string;
  options: readonly { value: string; label: string }[];
  value: string | null;
  onPick: (value: string) => void;
};

/** 고민 상황을 하나 고르는 줄 목록. 누르면 바로 다음으로 넘어가므로 라디오가 아닌 버튼이다 */
export function SituationList({ label, options, value, onPick }: SituationListProps) {
  return (
    <div role="group" aria-label={label} className="flex flex-col">
      {options.map((option) => {
        const selected = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            aria-pressed={selected}
            data-checked={selected || undefined}
            onClick={() => onPick(option.value)}
            className="group/row flex cursor-pointer items-center gap-3 rounded-12 py-3.25 text-left text-[1.0625rem] leading-6 font-medium tracking-[-0.02em] text-label-normal focus-visible:outline-2 focus-visible:outline-line-focus data-checked:font-semibold data-checked:text-label-strong"
          >
            <span
              aria-hidden
              className="grid size-5.5 shrink-0 place-items-center rounded-full border border-[#8fadd3] bg-[#8fadd3]/12 group-data-checked/row:border-transparent group-data-checked/row:bg-label-strong motion-safe:transition-colors"
            >
              <span className="size-2 rounded-full bg-label-inverse opacity-0 group-data-checked/row:opacity-100" />
            </span>
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
