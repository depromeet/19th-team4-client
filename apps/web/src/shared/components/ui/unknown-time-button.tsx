/** 태어난 시간을 모를 때 누르는 60×40 알약 */
export function UnknownTimeButton({ unknown, onClick }: { unknown: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      aria-label="태어난 시간 모름"
      aria-pressed={unknown}
      onClick={onClick}
      className="h-10 w-15 shrink-0 cursor-pointer rounded-full bg-background-card text-body-md-strong text-label-assistive focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-line-focus aria-pressed:bg-surface-selected aria-pressed:text-label-inverse motion-safe:transition-colors"
    >
      모름
    </button>
  );
}
