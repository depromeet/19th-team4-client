import type { SVGProps } from 'react';

import { KEYPAD_DIGITS, type KeypadKey } from '@/features/onboarding/utils/keypad';
import { cn } from '@/shared/utils/cn';

const KEY_CLASS =
  'flex h-11.5 cursor-pointer touch-manipulation items-center justify-center rounded-[7px] text-[1.375rem] font-medium tracking-[-0.01em] text-label-system select-none';

/** 06-1 숫자 키패드. 입력칸 위 대신 화면 아래에 붙고, 누르는 동안 입력칸의 포커스를 지킨다. */
export function NumberKeypad({ onKey }: { onKey: (key: KeypadKey) => void }) {
  return (
    <div
      role="group"
      aria-label="숫자 키패드"
      onMouseDown={(event) => event.preventDefault()}
      // 셸의 좌우 여백과 하단 safe-area 까지 채운다.
      className="grid grid-cols-3 content-start gap-x-1.5 gap-y-[7px] bg-background-raised px-1.5 pt-2 pb-[calc(3.3125rem+env(safe-area-inset-bottom))]"
    >
      {KEYPAD_DIGITS.map((digit) => (
        <button
          key={digit}
          type="button"
          // 키보드 사용자는 입력칸에 바로 쓰므로 탭 순서에서는 뺀다.
          tabIndex={-1}
          onClick={() => onKey(digit)}
          className={cn(
            KEY_CLASS,
            'bg-line-strong active:bg-label-disabled',
            digit === '0' && 'col-start-2',
          )}
        >
          {digit}
        </button>
      ))}
      <button
        type="button"
        tabIndex={-1}
        aria-label="지우기"
        onClick={() => onKey('delete')}
        className={cn(KEY_CLASS, 'active:bg-line-strong')}
      >
        <DeleteIcon />
      </button>
    </div>
  );
}

function DeleteIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg width="26" height="26" viewBox="0 0 26 26" fill="none" aria-hidden {...props}>
      <path
        d="M9.2 6h12.3v14H9.2L2.8 13 9.2 6Zm3.6 4 6 6m0-6-6 6"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinejoin="round"
        strokeLinecap="round"
      />
    </svg>
  );
}
