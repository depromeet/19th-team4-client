export const TOAST_ICON_SRC = '/images/onboarding/exclamation-circle.svg';

/** 화면 이동 없이 결과만 알리는 토스트 (Figma `Toast` Error·Offline) */
export function Toast({ message }: { message: string }) {
  return (
    <div
      role="alert"
      className="flex items-center gap-2.5 rounded-[14px] bg-surface-elevated px-4 py-3.5 drop-shadow-[0_8px_12px_rgba(0,0,0,0.4)] motion-safe:animate-field-in"
    >
      {/* eslint-disable-next-line @next/next/no-img-element -- 정적 SVG 아이콘 */}
      <img
        src={TOAST_ICON_SRC}
        alt=""
        aria-hidden
        width={20}
        height={20}
        className="size-5 shrink-0"
      />
      <p className="min-w-0 flex-1 text-body-md font-semibold text-label-strong">{message}</p>
    </div>
  );
}
